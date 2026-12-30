/**
 * خامات إجرائية مرسومة على canvas — لا ملفات صور خارجية، فلا شيء يفشل تحميله.
 * كل خامة تُنشأ مرة واحدة وتُخزّن.
 */
import * as THREE from 'three';

const cache = new Map<string, THREE.CanvasTexture>();

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas2d(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable');
  return [c, ctx];
}

function finish(c: HTMLCanvasElement, repeat: [number, number] = [1, 1], srgb = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 4;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function cached(key: string, make: () => THREE.CanvasTexture): THREE.CanvasTexture {
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = make();
  cache.set(key, tex);
  return tex;
}

/* ------------------------------ الأرضية ------------------------------ */
export function woodFloorTexture(): THREE.CanvasTexture {
  return cached('floor', () => {
    const [c, ctx] = canvas2d(512);
    const rand = mulberry32(7);
    ctx.fillStyle = '#33251a';
    ctx.fillRect(0, 0, 512, 512);
    const planks = 6;
    const ph = 512 / planks;
    for (let i = 0; i < planks; i++) {
      const tone = 26 + Math.floor(rand() * 16);
      ctx.fillStyle = `rgb(${tone + 26}, ${tone + 14}, ${tone + 4})`;
      ctx.fillRect(0, i * ph + 1, 512, ph - 2);
      // عروق الخشب
      for (let g = 0; g < 26; g++) {
        const y = i * ph + rand() * ph;
        ctx.strokeStyle = `rgba(20,12,6,${0.05 + rand() * 0.14})`;
        ctx.lineWidth = 0.6 + rand() * 1.4;
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= 512; x += 32) {
          ctx.lineTo(x, y + Math.sin((x + i * 90) * 0.02) * 2.2 + (rand() - 0.5) * 1.6);
        }
        ctx.stroke();
      }
      // فواصل الألواح
      ctx.fillStyle = 'rgba(10,6,3,0.85)';
      ctx.fillRect(0, i * ph, 512, 1.6);
      // وصلات عشوائية
      const seam = Math.floor(rand() * 512);
      ctx.fillRect(seam, i * ph, 1.6, ph);
    }
    // غبار واهتراء
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = `rgba(0,0,0,${rand() * 0.12})`;
      ctx.fillRect(rand() * 512, rand() * 512, 1 + rand() * 3, 1 + rand() * 2);
    }
    return finish(c, [3, 3]);
  });
}

/* ------------------------------ الجدران ------------------------------ */
export function wallTexture(): THREE.CanvasTexture {
  return cached('wall', () => {
    const [c, ctx] = canvas2d(512);
    const rand = mulberry32(21);
    ctx.fillStyle = '#4a4033';
    ctx.fillRect(0, 0, 512, 512);
    // خطوط ورق الجدران العمودية
    for (let x = 0; x < 512; x += 32) {
      ctx.fillStyle = 'rgba(255,235,200,0.022)';
      ctx.fillRect(x, 0, 14, 512);
    }
    // بقع رطوبة
    for (let i = 0; i < 26; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = 20 + rand() * 90;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(18,14,10,${0.06 + rand() * 0.1})`);
      g.addColorStop(1, 'rgba(18,14,10,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // حبيبات
    for (let i = 0; i < 4000; i++) {
      ctx.fillStyle = `rgba(${rand() > 0.5 ? '255,240,215' : '20,16,12'},${rand() * 0.05})`;
      ctx.fillRect(rand() * 512, rand() * 512, 1.5, 1.5);
    }
    return finish(c, [2.5, 1.4]);
  });
}

export function hallWallTexture(): THREE.CanvasTexture {
  return cached('hall-wall', () => {
    const [c, ctx] = canvas2d(256);
    const rand = mulberry32(33);
    ctx.fillStyle = '#3a3730';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      ctx.fillStyle = `rgba(${rand() > 0.6 ? '230,220,200' : '12,10,8'},${rand() * 0.07})`;
      ctx.fillRect(rand() * 256, rand() * 256, 1.5, 1.5);
    }
    for (let i = 0; i < 14; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      const r = 15 + rand() * 50;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(10,8,6,0.18)');
      g.addColorStop(1, 'rgba(10,8,6,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    return finish(c, [2, 1.5]);
  });
}

/* ------------------------------ الخشب ------------------------------ */
export function woodTexture(): THREE.CanvasTexture {
  return cached('wood', () => {
    const [c, ctx] = canvas2d(256);
    const rand = mulberry32(51);
    ctx.fillStyle = '#4a3221';
    ctx.fillRect(0, 0, 256, 256);
    for (let g = 0; g < 60; g++) {
      const y = rand() * 256;
      ctx.strokeStyle = `rgba(28,17,9,${0.08 + rand() * 0.2})`;
      ctx.lineWidth = 0.5 + rand() * 1.6;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= 256; x += 16) {
        ctx.lineTo(x, y + Math.sin(x * 0.04 + g) * 1.8);
      }
      ctx.stroke();
    }
    for (let i = 0; i < 600; i++) {
      ctx.fillStyle = `rgba(0,0,0,${rand() * 0.1})`;
      ctx.fillRect(rand() * 256, rand() * 256, 2, 1);
    }
    return finish(c, [1, 1]);
  });
}

/* ------------------------------ القماش ------------------------------ */
export function fabricTexture(base = '#5a4a3e'): THREE.CanvasTexture {
  return cached(`fabric-${base}`, () => {
    const [c, ctx] = canvas2d(256);
    const rand = mulberry32(67);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 3) {
      ctx.fillStyle = `rgba(0,0,0,${0.03 + rand() * 0.05})`;
      ctx.fillRect(0, y, 256, 1);
    }
    for (let x = 0; x < 256; x += 3) {
      ctx.fillStyle = `rgba(255,255,255,${0.015 + rand() * 0.03})`;
      ctx.fillRect(x, 0, 1, 256);
    }
    for (let i = 0; i < 1200; i++) {
      ctx.fillStyle = `rgba(0,0,0,${rand() * 0.08})`;
      ctx.fillRect(rand() * 256, rand() * 256, 2, 2);
    }
    return finish(c, [2, 2]);
  });
}

/* ------------------------------ السجاد ------------------------------ */
export function rugTexture(): THREE.CanvasTexture {
  return cached('rug', () => {
    const [c, ctx] = canvas2d(512);
    const rand = mulberry32(88);
    ctx.fillStyle = '#4a2a26';
    ctx.fillRect(0, 0, 512, 512);
    // إطار
    ctx.strokeStyle = '#6b4030';
    ctx.lineWidth = 14;
    ctx.strokeRect(20, 20, 472, 472);
    ctx.strokeStyle = '#2c1a16';
    ctx.lineWidth = 4;
    ctx.strokeRect(40, 40, 432, 432);
    // نقش مركزي
    ctx.save();
    ctx.translate(256, 256);
    ctx.strokeStyle = 'rgba(160,120,90,0.55)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, 60 + i * 12, 34 + i * 8, (i * Math.PI) / 12, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    for (let i = 0; i < 6000; i++) {
      ctx.fillStyle = `rgba(${rand() > 0.5 ? '0,0,0' : '210,180,150'},${rand() * 0.07})`;
      ctx.fillRect(rand() * 512, rand() * 512, 2, 2);
    }
    return finish(c, [1, 1]);
  });
}

/* ------------------------------ الورق ------------------------------ */
export function paperTexture(): THREE.CanvasTexture {
  return cached('paper', () => {
    const [c, ctx] = canvas2d(256);
    const rand = mulberry32(101);
    ctx.fillStyle = '#d6c9ab';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) {
      ctx.fillStyle = `rgba(120,100,70,${rand() * 0.09})`;
      ctx.fillRect(rand() * 256, rand() * 256, 2, 2);
    }
    const g = ctx.createRadialGradient(128, 128, 40, 128, 128, 190);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(60,45,25,0.28)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    // أسطر مكتوبة
    ctx.strokeStyle = 'rgba(40,30,20,0.5)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 9; i++) {
      const y = 60 + i * 18;
      ctx.beginPath();
      ctx.moveTo(40, y);
      ctx.lineTo(40 + (90 + rand() * 110), y);
      ctx.stroke();
    }
    return finish(c, [1, 1]);
  });
}

/* ------------------------------ صور عائلية ------------------------------ */
export function photoTexture(variant: number): THREE.CanvasTexture {
  return cached(`photo-${variant}`, () => {
    const [c, ctx] = canvas2d(256);
    const rand = mulberry32(200 + variant * 17);
    // خلفية عتيقة
    const g0 = ctx.createLinearGradient(0, 0, 0, 256);
    g0.addColorStop(0, '#6b5a44');
    g0.addColorStop(1, '#3a2f24');
    ctx.fillStyle = g0;
    ctx.fillRect(0, 0, 256, 256);
    // ضوء نافذة
    const gl = ctx.createRadialGradient(190, 60, 5, 190, 60, 190);
    gl.addColorStop(0, 'rgba(240,220,180,0.35)');
    gl.addColorStop(1, 'rgba(240,220,180,0)');
    ctx.fillStyle = gl;
    ctx.fillRect(0, 0, 256, 256);
    // أشخاص
    const count = 3 + (variant % 2);
    const baseY = 232;
    for (let i = 0; i < count; i++) {
      const cx = 40 + i * (176 / Math.max(1, count - 1)) + (rand() - 0.5) * 10;
      const h = i === 1 ? 150 : 118 + rand() * 20;
      const w = 30 + rand() * 12;
      ctx.fillStyle = 'rgba(24,18,14,0.88)';
      // جسم
      ctx.beginPath();
      ctx.moveTo(cx - w, baseY);
      ctx.quadraticCurveTo(cx - w * 0.9, baseY - h * 0.62, cx, baseY - h * 0.66);
      ctx.quadraticCurveTo(cx + w * 0.9, baseY - h * 0.62, cx + w, baseY);
      ctx.closePath();
      ctx.fill();
      // رأس
      ctx.beginPath();
      ctx.arc(cx, baseY - h * 0.78, w * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
    // وجه مشطوب في كل صورة
    const sx = 40 + ((variant * 2) % count) * (176 / Math.max(1, count - 1));
    ctx.strokeStyle = 'rgba(225,220,210,0.85)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      const y0 = 150 + rand() * 70;
      ctx.moveTo(sx - 22 + rand() * 8, y0);
      ctx.lineTo(sx + 20 + rand() * 8, y0 + (rand() - 0.5) * 14);
      ctx.stroke();
    }
    // خدوش وحبيبات
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = `rgba(${rand() > 0.5 ? '255,245,225' : '0,0,0'},${rand() * 0.07})`;
      ctx.fillRect(rand() * 256, rand() * 256, 2, 2);
    }
    const vg = ctx.createRadialGradient(128, 128, 60, 128, 128, 190);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, 256, 256);
    return finish(c, [1, 1]);
  });
}

/* ------------------------------ زجاج المطر ------------------------------ */
export function rainGlassTexture(): THREE.CanvasTexture {
  return cached('rain-glass', () => {
    const [c, ctx] = canvas2d(256);
    const rand = mulberry32(303);
    ctx.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 190; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      const r = 1 + rand() * 3.4;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2);
      g.addColorStop(0, 'rgba(220,235,255,0.5)');
      g.addColorStop(1, 'rgba(200,220,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r * 2, 0, Math.PI * 2);
      ctx.fill();
      // ذيل القطرة
      ctx.strokeStyle = 'rgba(210,230,255,0.18)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 1.5, y + 6 + rand() * 22);
      ctx.stroke();
    }
    return finish(c, [1, 1], false);
  });
}

/* ------------------------------ سماء الليل ------------------------------ */
export function nightSkyTexture(): THREE.CanvasTexture {
  return cached('night', () => {
    const [c, ctx] = canvas2d(256);
    const rand = mulberry32(404);
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#0a1018');
    g.addColorStop(0.55, '#121a24');
    g.addColorStop(1, '#060a0e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = `rgba(200,220,255,${rand() * 0.18})`;
      ctx.fillRect(rand() * 256, rand() * 120, 1.5, 1.5);
    }
    // silhouette: أشجار وسياج
    ctx.fillStyle = 'rgba(4,7,9,0.95)';
    for (let i = 0; i < 5; i++) {
      const x = i * 58 + rand() * 20;
      ctx.beginPath();
      ctx.moveTo(x, 256);
      ctx.lineTo(x + 6, 150 + rand() * 40);
      ctx.lineTo(x + 18, 170 + rand() * 30);
      ctx.lineTo(x + 26, 256);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(6,9,12,0.9)';
    ctx.fillRect(0, 214, 256, 42);
    return finish(c, [1, 1]);
  });
}

/* ------------------------------ قماش الستارة ------------------------------ */
export function curtainTexture(): THREE.CanvasTexture {
  return cached('curtain', () => {
    const [c, ctx] = canvas2d(128);
    const rand = mulberry32(505);
    ctx.fillStyle = '#3d2f28';
    ctx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 8) {
      const g = ctx.createLinearGradient(x, 0, x + 8, 0);
      g.addColorStop(0, 'rgba(0,0,0,0.35)');
      g.addColorStop(0.5, 'rgba(255,220,180,0.06)');
      g.addColorStop(1, 'rgba(0,0,0,0.35)');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 8, 128);
    }
    for (let i = 0; i < 700; i++) {
      ctx.fillStyle = `rgba(0,0,0,${rand() * 0.1})`;
      ctx.fillRect(rand() * 128, rand() * 128, 2, 2);
    }
    return finish(c, [2, 1]);
  });
}

export function tileTexture(): THREE.CanvasTexture {
  return cached('tile', () => {
    const [c, ctx] = canvas2d(512);
    const rand = mulberry32(707);
    ctx.fillStyle = '#3c3a35';
    ctx.fillRect(0, 0, 512, 512);
    const n = 4;
    const s = 512 / n;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const tone = 62 + Math.floor(rand() * 14);
        ctx.fillStyle = `rgb(${tone},${tone - 2},${tone - 6})`;
        ctx.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
        for (let k = 0; k < 120; k++) {
          ctx.fillStyle = `rgba(${rand() > 0.5 ? '255,255,255' : '0,0,0'},${rand() * 0.05})`;
          ctx.fillRect(i * s + rand() * s, j * s + rand() * s, 3, 3);
        }
      }
    }
    return finish(c, [3, 3]);
  });
}

export function stoneTexture(): THREE.CanvasTexture {
  return cached('stone', () => {
    const [c, ctx] = canvas2d(512);
    const rand = mulberry32(808);
    ctx.fillStyle = '#2a2723';
    ctx.fillRect(0, 0, 512, 512);
    let y = 0;
    while (y < 512) {
      const h = 40 + rand() * 26;
      let x = -rand() * 60;
      while (x < 512) {
        const w = 60 + rand() * 70;
        const tone = 52 + Math.floor(rand() * 22);
        ctx.fillStyle = `rgb(${tone},${tone - 3},${tone - 8})`;
        ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
        x += w;
      }
      y += h;
    }
    for (let i = 0; i < 4000; i++) {
      ctx.fillStyle = `rgba(${rand() > 0.5 ? '255,250,240' : '0,0,0'},${rand() * 0.06})`;
      ctx.fillRect(rand() * 512, rand() * 512, 2, 2);
    }
    return finish(c, [2, 1.6]);
  });
}

export function concreteTexture(): THREE.CanvasTexture {
  return cached('concrete', () => {
    const [c, ctx] = canvas2d(512);
    const rand = mulberry32(909);
    ctx.fillStyle = '#3a3833';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9000; i++) {
      const v = rand();
      ctx.fillStyle = `rgba(${v > 0.5 ? '220,215,205' : '10,9,8'},${rand() * 0.07})`;
      ctx.fillRect(rand() * 512, rand() * 512, 2.5, 2.5);
    }
    for (let i = 0; i < 22; i++) {
      const x = rand() * 512;
      const y2 = rand() * 512;
      const r = 20 + rand() * 70;
      const g = ctx.createRadialGradient(x, y2, 0, x, y2, r);
      g.addColorStop(0, 'rgba(12,11,10,0.2)');
      g.addColorStop(1, 'rgba(12,11,10,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y2 - r, r * 2, r * 2);
    }
    return finish(c, [3, 3]);
  });
}
