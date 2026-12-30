import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore';
import { audio } from '../audio/AudioEngine';
import { FRONT_DOORWAY } from '../data/livingRoom';
import { playerState } from '../player/playerState';

/**
 * مخرج الأحداث: يرتّب متى يرن الهاتف. لا يغيّر القصة بنفسه،
 * يقرأ حالة المخزن ويحرّك المؤقتات والصوت.
 */
export function Director() {
  const pendingRing = useRef(false);
  const pendingVisitor = useRef(false);
  const started = useGameStore((s) => s.started);
  const phase = useGameStore((s) => s.phase);
  const stage = useGameStore((s) => s.phoneStage);
  const callCount = useGameStore((s) => s.callLog.length);
  const cabinetSolved = useGameStore((s) => s.cabinetSolved);
  const visitorProgress = useGameStore((s) => s.visitorProgress);
  const visitorStage = useGameStore((s) => s.visitorStage);

  // أول مكالمة بعد 14 ثانية من بدء اللعب — إن لم يسمعها اللاعب من قبل
  useEffect(() => {
    if (!started || callCount > 0) return;
    const gs = useGameStore.getState();
    if (gs.phoneStage !== 'idle') return;
    const id = window.setTimeout(() => {
      const now = useGameStore.getState();
      if (now.phoneStage !== 'idle') return;
      const free = now.phase === 'playing' && !now.focus && now.overlay === 'none';
      if (free) now.ringPhone();
      else pendingRing.current = true;
    }, 14000);
    return () => window.clearTimeout(id);
  }, [started, callCount]);

  // الهاتف لا يرن أثناء التفحّص أو الحقيبة أو أي نافذة — ينتظر خروج اللاعب
  useEffect(() => {
    const id = window.setInterval(() => {
      if (!pendingRing.current) return;
      const now = useGameStore.getState();
      if (now.phoneStage !== 'idle') return;
      if (now.phase !== 'playing' || now.focus || now.overlay !== 'none') return;
      pendingRing.current = false;
      now.ringPhone();
    }, 350);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const eligible =
      visitorProgress === 0 ? callCount > 0 : visitorProgress === 1 && cabinetSolved;
    if (!started || !eligible || visitorStage !== 'idle') return;
    const delay = visitorProgress === 0 ? 9000 : 6500;
    const id = window.setTimeout(() => {
      const now = useGameStore.getState();
      const stillEligible =
        now.visitorProgress === 0
          ? now.callLog.length > 0
          : now.visitorProgress === 1 && now.cabinetSolved;
      if (!stillEligible || now.visitorStage !== 'idle') return;
      const free = now.phase === 'playing' && !now.focus && now.overlay === 'none';
      if (free) now.beginVisitor();
      else pendingVisitor.current = true;
    }, delay);
    return () => window.clearTimeout(id);
  }, [started, callCount, cabinetSolved, visitorProgress, visitorStage]);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (!pendingVisitor.current) return;
      const now = useGameStore.getState();
      const eligible =
        now.visitorProgress === 0
          ? now.callLog.length > 0
          : now.visitorProgress === 1 && now.cabinetSolved;
      if (!eligible || now.visitorStage !== 'idle') {
        pendingVisitor.current = false;
        return;
      }
      if (now.phase !== 'playing' || now.focus || now.overlay !== 'none') return;
      pendingVisitor.current = false;
      now.beginVisitor();
    }, 350);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (visitorStage !== 'knocking') return;
    const dx = (FRONT_DOORWAY.x1 + FRONT_DOORWAY.x2) / 2 - playerState.x;
    const dz = FRONT_DOORWAY.z - playerState.z;
    const pan = (Math.cos(playerState.yaw) * dx - Math.sin(playerState.yaw) * dz) / Math.max(1, Math.hypot(dx, dz));
    audio.knock(pan);
  }, [visitorStage, visitorProgress]);

  useEffect(() => {
    if (stage === 'ringing' && phase === 'playing') {
      audio.startRing();
    } else {
      audio.stopRing();
    }
    return () => audio.stopRing();
  }, [stage, phase]);

  return null;
}

/** يربط إعدادات الصوت بالمحرّك ويبدأ مطر الخلفية. */
export function AudioSync() {
  const settings = useGameStore((s) => s.settings);
  const phase = useGameStore((s) => s.phase);
  const started = useGameStore((s) => s.started);

  useEffect(() => {
    audio.setVolumes({
      master: settings.masterVolume,
      ambient: settings.ambientVolume,
      sfx: settings.sfxVolume,
    });
    audio.setMuted(settings.muted);
  }, [settings.masterVolume, settings.ambientVolume, settings.sfxVolume, settings.muted]);

  useEffect(() => {
    if (started && (phase === 'playing' || phase === 'paused' || phase === 'phone')) {
      audio.startAmbience();
      audio.startDrone();
      audio.startCreaks();
    }
  }, [started, phase]);

  return null;
}
