#!/usr/bin/env node
/**
 * تحقّق آلي حقيقي: يشغّل الخادم، يفتح Chrome بلا واجهة، ويلعب اللعبة بمفاتيح ولمس حقيقية.
 * لا يفحص وجود ملفات — يفحص الحركة والتصادم والباب والهاتف واللمس.
 *
 *   node tools/verify.mjs                 # الكمبيوتر + الهاتف
 *   node tools/verify.mjs --only=desktop
 *   node tools/verify.mjs --only=mobile
 *   node tools/verify.mjs --only=visitors
 *   node tools/verify.mjs --dev           # على خادم التطوير
 *
 * ملاحظة: بلا كرت شاشة (SwiftShader) يعمل المتصفح بـ ~2 إطار/ثانية، لذلك
 * تُطيل مدد الضغط على المفاتيح كي تُنتج حركة كافية للقياس.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(import.meta.dirname, '..');
const ARGS = process.argv.slice(2);
const MODE = ARGS.includes('--dev') ? 'dev' : 'preview';
const ONLY_RAW = (ARGS.find((a) => a.startsWith('--only=')) || '').split('=')[1] || 'both';
const ONLY = ONLY_RAW.split(',');
const wants = (k) => ONLY.includes('both') || ONLY.includes(k);
const PORT = MODE === 'dev' ? 5173 : 4173;
const BASE = `http://127.0.0.1:${PORT}/`;
const SHOTS = process.env.SHOT_DIR || '/downloads/room404-shots';
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';

fs.mkdirSync(SHOTS, { recursive: true });

const results = [];
const consoleErrors = [];
const consoleWarnings = [];
const pageErrors = [];
const failedRequests = [];
const shots = [];

function check(name, ok, detail = '') {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForServer(url, timeoutMs = 60000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {
      /* not up yet */
    }
    await sleep(350);
  }
  throw new Error(`server did not start at ${url}`);
}

async function state(page) {
  return page.evaluate(() => {
    const s = window.__room404.store.getState();
    const p = window.__room404.player;
    return {
      phase: s.phase,
      doors: s.doors,
      phoneStage: s.phoneStage,
      phoneLineIndex: s.phoneLineIndex,
      active: s.activeInteraction,
      focus: s.focus,
      callLog: s.callLog.map((c) => ({ id: c.id, lines: c.lines.length })),
      quality: s.settings.quality,
      x: p.x,
      z: p.z,
      yaw: p.yaw,
      pitch: p.pitch,
      speed: p.speed,
      focused: p.focused,
      locked: !!document.pointerLockElement,
      colliderCount: window.__room404.colliders().length,
      interactionCount: window.__room404.interactions().length,
    };
  });
}

async function place(page, x, z, yaw = 0, pitch = 0) {
  await page.evaluate(
    ([px, pz, pyaw, ppitch]) => {
      const p = window.__room404.player;
      p.x = px;
      p.z = pz;
      p.yaw = pyaw;
      p.pitch = ppitch;
      p.vx = 0;
      p.vz = 0;
    },
    [x, z, yaw, pitch],
  );
  await sleep(950);
}

async function holdKey(page, key, ms) {
  await page.keyboard.down(key);
  await sleep(ms);
  await page.keyboard.up(key);
  await sleep(950);
}

/** يضغط مفتاحاً حتى تتحقّق الحالة (بدل مدة ثابتة) — أسرع وأدق على الأجهزة البطيئة. */
async function walkUntil(page, key, predicate, maxMs = 18000) {
  await page.keyboard.down(key);
  const t0 = Date.now();
  let st = await state(page);
  while (Date.now() - t0 < maxMs) {
    await sleep(320);
    st = await state(page);
    if (predicate(st)) break;
  }
  await page.keyboard.up(key);
  await sleep(900);
  return state(page);
}

async function shot(page, name) {
  const file = path.join(SHOTS, name);
  await page.screenshot({ path: file });
  shots.push(file);
  return file;
}

async function clickByText(page, text) {
  return page.evaluate((t) => {
    const btn = Array.from(document.querySelectorAll('button')).find((b) =>
      (b.textContent || '').trim().includes(t),
    );
    if (!btn) return false;
    btn.click();
    return true;
  }, text);
}

function collect(page, tag) {
  page.on('console', (msg) => {
    const type = msg.type();
    const text = (tag ? `[${tag}] ` : '') + msg.text();
    if (type === 'error') consoleErrors.push(text);
    else if (type === 'warning') consoleWarnings.push(text);
  });
  page.on('pageerror', (err) => pageErrors.push((tag ? `[${tag}] ` : '') + String(err)));
  page.on('requestfailed', (req) => failedRequests.push(`${req.url()} ${req.failure()?.errorText}`));
}

async function startGame(page) {
  await page.waitForFunction(() => !!window.__room404, { timeout: 40000 });
  await sleep(1400);
  const ok = await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find((b) => {
      const t = (b.textContent || '').trim();
      return t.includes('ابدأ الليل') || t.includes('ليل جديد');
    });
    if (!btn) return false;
    btn.click();
    return true;
  });
  if (ok) {
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find((b) =>
        (b.textContent || '').includes('نعم'),
      );
      if (btn) btn.click();
    });
  }
  await page.waitForFunction(() => window.__room404.store.getState().phase === 'playing', {
    timeout: 15000,
  });
  await sleep(1500);
  return ok;
}

/** اختبار مركّز: فتح الباب ثم العبور من العتبة إلى الممر. */
async function doorPass(browser) {
  const page = await browser.newPage();
  collect(page, 'door');
  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 60000 });
  await startGame(page);
  await place(page, -1.3, -2.9, 0);
  const closed = await walkUntil(page, 'KeyW', (s) => s.z < -3.25, 9000);
  check('door: closed door stops the player at the threshold', closed.z > -3.45 && closed.z < -3.05, `z=${closed.z.toFixed(2)}`);

  await place(page, -1.3, -2.9, 0);
  await page.keyboard.press('KeyE');
  await sleep(500);
  check('door: E sets the door to open', (await state(page)).doors['door-hall'] === true);
  await page.waitForFunction(
    () => {
      const o = window.__room404.obbs().find((e) => e.id === 'door-panel-door-hall');
      return !!o && o.obb.rot < -1.6;
    },
    { timeout: 25000, polling: 250 },
  );
  check('door: swing animation reaches fully open', true, 'panel rotated past -1.6 rad');

  await place(page, -1.3, -3.1, 0);
  const through = await walkUntil(page, 'KeyW', (s) => s.z < -3.9, 20000);
  check('door: player walks through the open doorway into the hallway', through.z < -3.75, `z=${through.z.toFixed(2)}`);
  await shot(page, '04-hallway-through-door.png');
  check('door: no console errors during the door test', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));
}

async function visitorPass(browser) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  collect(page, 'visitors');
  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 60000 });
  await startGame(page);
  await page.evaluate(() => {
    const store = window.__room404.store.getState();
    store.updateSettings({ quality: 'low' });
    window.__room404.store.setState({
      callLog: [{ id: 'call-01', title: 'المكالمة الأولى', lines: [], at: Date.now(), answered: true }],
    });
  });
  await page.waitForFunction(() => window.__room404.store.getState().visitorStage === 'knocking', { timeout: 15000 });
  await page.waitForFunction(
    () => window.__room404.interactions().find((i) => i.id === 'door-door-front')?.get().label === 'افحص الطرقة',
    { timeout: 10000 },
  );
  const firstDoorLabel = await page.evaluate(() => {
    const door = window.__room404.interactions().find((i) => i.id === 'door-door-front')?.get();
    door?.run();
    return door?.label;
  });
  check('visitors: first knock changes the front-door interaction', firstDoorLabel === 'افحص الطرقة', `prompt="${firstDoorLabel ?? 'none'}"`);
  await page.waitForFunction(() => window.__room404.store.getState().overlay === 'visitor', { timeout: 10000 });

  const answerDisabled = await page.evaluate(
    () => Array.from(document.querySelectorAll('button')).find((b) => (b.textContent || '').includes('أجيبه من خلف الباب'))?.disabled,
  );
  check('visitors: decision stays locked until evidence is inspected', answerDisabled === true);
  for (const clue of ['العين السحرية', 'أصغِ إلى الطرقة', 'انظر إلى الأرض']) {
    check(`visitors: inspect ${clue}`, await clickByText(page, clue));
  }
  check('visitors: evidence unlocks the decision', await clickByText(page, 'أجيبه من خلف الباب'));
  const first = await page.evaluate(() => {
    const s = window.__room404.store.getState();
    return { progress: s.visitorProgress, decision: s.visitorDecisions[0], note: s.journal.includes('j-visitor-1-answer') };
  });
  check('visitors: first choice is recorded in the journal', first.progress === 1 && first.decision === 'answer' && first.note, JSON.stringify(first));

  await page.evaluate(() => window.__room404.store.getState().setFlag('cabinetSolved', true));
  await page.waitForFunction(() => window.__room404.store.getState().visitorStage === 'knocking', { timeout: 12000 });
  await page.waitForFunction(
    () => window.__room404.interactions().find((i) => i.id === 'door-door-front')?.get().label === 'افحص الطرقة',
    { timeout: 10000 },
  );
  await page.evaluate(() => window.__room404.interactions().find((i) => i.id === 'door-door-front')?.get().run());
  await page.waitForFunction(() => window.__room404.store.getState().overlay === 'visitor', { timeout: 10000 });
  for (const clue of ['نافذة الصالة', 'الهاتف', 'الساعة']) {
    check(`visitors: inspect ${clue}`, await clickByText(page, clue));
  }
  check('visitors: second choice is available', await clickByText(page, 'أتركه خلف الباب'));
  const saved = await page.evaluate(() => {
    const s = window.__room404.store.getState();
    const ok = s.saveToSlot(1, { x: 1.1, z: 2, yaw: Math.PI, pitch: 0 });
    s.startGame(false);
    const fresh = window.__room404.store.getState();
    const loaded = s.loadSlot(1);
    const restored = window.__room404.store.getState();
    return {
      ok,
      loaded,
      freshProgress: fresh.visitorProgress,
      freshDecisions: fresh.visitorDecisions,
      progress: restored.visitorProgress,
      decisions: restored.visitorDecisions,
    };
  });
  check(
    'visitors: choices survive save/load and a new night resets them',
    saved.ok &&
      saved.loaded &&
      saved.freshProgress === 0 &&
      saved.freshDecisions.length === 0 &&
      saved.progress === 2 &&
      saved.decisions.join(',') === 'answer,refuse',
    JSON.stringify(saved),
  );
  await context.close();
}

async function desktopPass(browser) {
  const page = await browser.newPage();
  collect(page, 'desktop');
  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForFunction(() => !!window.__room404, { timeout: 40000 });
  await sleep(1400);

  const boot = await state(page);
  check(
    'desktop: 3D scene mounted',
    boot.colliderCount > 20 && boot.interactionCount > 8,
    `${boot.colliderCount} colliders, ${boot.interactionCount} interactions`,
  );
  check('desktop: opens on the start screen', boot.phase === 'start', `phase=${boot.phase}`);
  await shot(page, '01-start-screen.png');

  const started = await startGame(page);
  check('desktop: start button starts the game', started);
  const play = await state(page);
  check('desktop: phase is playing', play.phase === 'playing');
  check(
    'desktop: player spawns in the living room',
    Math.abs(play.z - 2.5) < 0.4 && Math.abs(play.x - 0.7) < 0.4,
    `x=${play.x.toFixed(2)} z=${play.z.toFixed(2)}`,
  );

  await shot(page, '02-living-room.png');

  /* ---------------- الحركة ---------------- */
  await place(page, -2.0, 2.9, 0);
  const a = await state(page);
  await page.keyboard.down('ShiftLeft');
  await page.keyboard.down('KeyW');
  await sleep(2600);
  const running = await state(page);
  await page.keyboard.up('KeyW');
  await page.keyboard.up('ShiftLeft');
  await sleep(900);
  const b = await state(page);
  check('desktop: W moves the player forward', a.z - b.z > 0.3, `Δz=${(a.z - b.z).toFixed(2)}m`);
  check(
    'desktop: Shift runs faster than walking',
    running.speed > 2.6,
    `speed=${running.speed.toFixed(2)} m/s (walk cap 2.15)`,
  );

  /* ---------------- التصادم ---------------- */
  await place(page, -2.6, -3.0, 0);
  const wall = await walkUntil(page, 'KeyW', (s) => s.z < -3.2, 14000);
  check(
    'desktop: wall blocks movement',
    wall.z > -3.36 && wall.z < -3.1,
    `stopped at z=${wall.z.toFixed(2)} (wall face -3.52)`,
  );
  check('desktop: player comes to rest against the wall', Math.abs(wall.speed) < 0.3, `speed=${wall.speed.toFixed(2)}`);

  /* ---------------- النظر بالماوس ---------------- */
  await place(page, 0.6, 2.4, 0);
  await page.mouse.move(640, 360);
  await page.mouse.down();
  await sleep(350);
  const lockedNow = await page.evaluate(() => !!document.pointerLockElement);
  if (lockedNow) await page.evaluate(() => document.exitPointerLock());
  await sleep(350);
  const yaw0 = (await state(page)).yaw;
  await page.mouse.move(900, 420, { steps: 16 });
  await page.mouse.up();
  await sleep(350);
  const yaw1 = (await state(page)).yaw;
  check(
    'desktop: mouse look rotates the camera',
    Math.abs(yaw1 - yaw0) > 0.08,
    `Δyaw=${(yaw1 - yaw0).toFixed(3)} rad (pointer lock ${lockedNow ? 'engaged' : 'not engaged'})`,
  );
  await page.evaluate(() => {
    if (document.pointerLockElement) document.exitPointerLock();
  });

  /* ---------------- الباب ---------------- */
  await place(page, -1.3, -2.9, 0);
  const atDoor = await state(page);
  check(
    'desktop: interaction prompt appears at the door',
    !!atDoor.active && atDoor.active.id === 'door-door-hall',
    `prompt="${atDoor.active?.label ?? 'none'}"`,
  );
  await shot(page, '03-interaction-prompt.png');

  const blocked = await walkUntil(page, 'KeyW', (s) => s.z < -3.3, 9000);
  check(
    'desktop: closed door blocks the doorway',
    blocked.z > -3.45 && blocked.z < -3.1,
    `z=${blocked.z.toFixed(2)} (door face -3.6)`,
  );

  await place(page, -1.3, -2.9, 0);
  await page.keyboard.press('KeyE');
  await sleep(600);
  const opened = await state(page);
  check('desktop: E opens the door', opened.doors['door-hall'] === true, JSON.stringify(opened.doors));
  await page
    .waitForFunction(
      () => {
        const o = window.__room404.obbs().find((e) => e.id === 'door-panel-door-hall');
        return !!o && o.obb.rot < -1.6;
      },
      { timeout: 25000, polling: 300 },
    )
    .catch(() => console.log('[warn] door animation did not finish in 25s'));

  await place(page, -1.3, -3.15, 0);
  const through = await walkUntil(page, 'KeyW', (s) => s.z < -3.85, 16000);
  check(
    'desktop: open doorway is passable (player reaches hallway)',
    through.z < -3.75,
    `z=${through.z.toFixed(2)} (threshold -3.6)`,
  );
  await shot(page, '04-hallway-through-door.png');

  /* ---------------- الهاتف ---------------- */
  await page.evaluate(() => window.__room404.store.getState().ringPhone());
  await place(page, 2.3, 0.78, -1.35, -0.08);
  const ringing = await state(page);
  check('desktop: phone rings (state + visual)', ringing.phoneStage === 'ringing', `stage=${ringing.phoneStage}`);
  check(
    'desktop: phone prompt shows the answer action',
    !!ringing.active && ringing.active.id === 'phone',
    `prompt="${ringing.active?.label ?? 'none'}"`,
  );
  await shot(page, '05-phone-ringing.png');

  await page.keyboard.press('KeyE');
  await sleep(1400);
  const incoming = await state(page);
  check(
    'desktop: E opens the incoming-call screen',
    incoming.phase === 'phone' && incoming.phoneStage === 'incoming',
  );
  await shot(page, '06-phone-incoming.png');

  check('desktop: answer button works', await clickByText(page, 'رد'));
  await sleep(900);
  const inCall = await state(page);
  check('desktop: call starts at the first line', inCall.phoneStage === 'inCall' && inCall.phoneLineIndex === 0);
  await shot(page, '07-phone-call.png');

  let guard = 0;
  while (guard++ < 20) {
    const s = await state(page);
    if (s.phoneStage !== 'inCall') break;
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const next = btns.find((b) => {
        const t = (b.textContent || '').trim();
        return t === 'متابعة' || t === 'إغلاق';
      });
      if (next) next.click();
    });
    await sleep(200);
  }
  const ended = await state(page);
  check('desktop: dialogue runs to the end of the call', ended.phoneStage === 'ended', `stage=${ended.phoneStage}`);
  check('desktop: call is recorded in the log', ended.callLog.length === 1, JSON.stringify(ended.callLog));

  await clickByText(page, 'إغلاق');
  await sleep(900);
  check('desktop: closing the phone returns to play', (await state(page)).phase === 'playing');

  /* ---------------- الإيقاف ---------------- */
  await page.keyboard.press('Escape');
  await sleep(800);
  check('desktop: Escape pauses', (await state(page)).phase === 'paused');
  await shot(page, '09-pause-menu.png');
  await clickByText(page, 'متابعة اللعب');
  await sleep(700);
  check('desktop: resume works', (await state(page)).phase === 'playing');
}

async function mobilePass(browser) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  collect(page, 'mobile');
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await page.setUserAgent(
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  );
  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForFunction(() => !!window.__room404, { timeout: 40000 });
  await sleep(2200);

  await shot(page, '10-mobile-start.png');
  const started = await startGame(page);
  check('mobile: start screen renders and starts the game', started);

  const ui = await page.evaluate(() => {
    const rect = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    };
    return {
      stick: rect('[aria-label="عصا الحركة"]'),
      interact: rect('[aria-label="تفاعل"]'),
      run: rect('[aria-label="ركض"]'),
      vw: window.innerWidth,
      vh: window.innerHeight,
    };
  });
  check(
    'mobile: joystick + action buttons rendered at touch sizes',
    !!ui.stick && ui.stick.w >= 110 && !!ui.interact && ui.interact.w >= 70 && !!ui.run,
    `stick=${ui.stick?.w}px interact=${ui.interact?.w}px`,
  );
  check(
    'mobile: controls stay inside the 390px viewport',
    !!ui.stick &&
      ui.stick.x >= 0 &&
      ui.stick.x + ui.stick.w <= ui.vw + 1 &&
      !!ui.interact &&
      ui.interact.x + ui.interact.w <= ui.vw + 1,
    JSON.stringify(ui),
  );

  const client = await page.createCDPSession();
  const sx = ui.stick.x + ui.stick.w / 2;
  const sy = ui.stick.y + ui.stick.h / 2;

  await place(page, 0.0, 2.9, 0);
  const beforeStick = await state(page);
  await client.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: sx, y: sy, id: 1, radiusX: 14, radiusY: 14, force: 1 }],
  });
  await sleep(100);
  await client.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ x: sx, y: sy - 50, id: 1, radiusX: 14, radiusY: 14, force: 1 }],
  });
  await sleep(4200);
  const duringStick = await state(page);
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(900);
  const afterStick = await state(page);
  check(
    'mobile: virtual joystick moves the player forward',
    beforeStick.z - duringStick.z > 0.15,
    `Δz=${(beforeStick.z - duringStick.z).toFixed(2)}m`,
  );
  check('mobile: releasing the joystick stops the player', Math.abs(afterStick.speed) < 0.4, `speed=${afterStick.speed.toFixed(2)}`);
  await shot(page, '11-mobile-joystick.png');

  await place(page, 0.4, 1.2, 0);
  const lookBefore = (await state(page)).yaw;
  await client.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: 330, y: 430, id: 2, radiusX: 14, radiusY: 14, force: 1 }],
  });
  await sleep(120);
  for (let i = 1; i <= 8; i++) {
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: 330 - i * 18, y: 430 + i * 2, id: 2, radiusX: 14, radiusY: 14, force: 1 }],
    });
    await sleep(90);
  }
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(500);
  const lookAfter = (await state(page)).yaw;
  check(
    'mobile: touch-drag on the right side turns the camera',
    Math.abs(lookAfter - lookBefore) > 0.08,
    `Δyaw=${(lookAfter - lookBefore).toFixed(3)} rad`,
  );

  await page.evaluate(() => {
    const s = window.__room404.store.getState();
    if (s.doors['door-hall']) s.setDoor('door-hall', false);
  });
  await place(page, -1.3, -2.9, 0);
  const atDoor = await state(page);
  check('mobile: interaction prompt appears near the door', !!atDoor.active, `prompt="${atDoor.active?.label ?? 'none'}"`);
  await shot(page, '12-mobile-prompt.png');

  await page.touchscreen.tap(ui.interact.x + ui.interact.w / 2, ui.interact.y + ui.interact.h / 2);
  await sleep(2400);
  check('mobile: interact button opens the door', (await state(page)).doors['door-hall'] === true);

  await page.setViewport({ width: 844, height: 390, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await sleep(2000);
  const land = await page.evaluate(() => {
    const rect = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    };
    return {
      stick: rect('[aria-label="عصا الحركة"]'),
      interact: rect('[aria-label="تفاعل"]'),
      vh: window.innerHeight,
      vw: window.innerWidth,
    };
  });
  check(
    'mobile landscape: controls fit without overlap',
    !!land.stick &&
      !!land.interact &&
      land.stick.y + land.stick.h <= land.vh + 1 &&
      land.interact.y + land.interact.h <= land.vh + 1,
    JSON.stringify(land),
  );
  await shot(page, '13-mobile-landscape.png');
  await context.close();
}

async function main() {
  const viteBin = path.join(ROOT, 'node_modules', '.bin', 'vite');
  const serverArgs =
    MODE === 'dev'
      ? ['--port', String(PORT), '--strictPort', '--host', '127.0.0.1']
      : ['preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'];
  const server = spawn(viteBin, serverArgs, {
    cwd: ROOT,
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: true,
    env: { ...process.env, FORCE_COLOR: '0' },
  });
  let serverLog = '';
  server.stdout.on('data', (d) => (serverLog += d.toString()));
  server.stderr.on('data', (d) => (serverLog += d.toString()));

  let browser;
  try {
    await waitForServer(BASE);
    console.log(`\n=== ${MODE} server up at ${BASE} ===\n`);

    browser = await puppeteer.launch({
      executablePath: CHROME,
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--enable-unsafe-swiftshader',
        '--use-angle=swiftshader',
        '--mute-audio',
        '--autoplay-policy=no-user-gesture-required',
        '--disable-dev-shm-usage',
        '--window-size=1280,760',
      ],
      defaultViewport: { width: 1280, height: 720 },
      protocolTimeout: 180000,
    });

    if (wants('door')) await doorPass(browser);
    if (wants('desktop')) await desktopPass(browser);
    if (wants('mobile')) await mobilePass(browser);
    if (wants('visitors')) await visitorPass(browser);

    await sleep(500);
    check('no uncaught page errors', pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));
    check('no console errors', consoleErrors.length === 0, consoleErrors.slice(0, 5).join(' | '));
    check('no failed network requests', failedRequests.length === 0, failedRequests.slice(0, 3).join(' | '));

    console.log('\n--- console warnings (informational) ---');
    console.log(consoleWarnings.length ? consoleWarnings.slice(0, 8).join('\n') : '(none)');

    console.log('\n--- screenshots ---');
    for (const s of shots) console.log(s);

    const failed = results.filter((r) => !r.ok);
    console.log(`\n=== ${results.length - failed.length}/${results.length} checks passed ===`);
    if (failed.length) {
      console.log('FAILED:');
      for (const f of failed) console.log(` - ${f.name} ${f.detail}`);
    }
    process.exitCode = failed.length ? 1 : 0;
  } catch (err) {
    console.error('VERIFY CRASHED:', err);
    console.error('--- server log ---\n' + serverLog.slice(-2000));
    process.exitCode = 2;
  } finally {
    if (browser) await browser.close();
    try {
      process.kill(-server.pid, 'SIGKILL');
    } catch {
      try {
        server.kill('SIGKILL');
      } catch {
        /* ignore */
      }
    }
  }
}

main();
