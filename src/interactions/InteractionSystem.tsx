import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { INTERACTION } from '../game/constants';
import { playerState } from '../player/playerState';
import { useGameStore } from '../store/gameStore';
import { getRegistry, triggerInteraction } from './interactionRegistry';

/** يختار أقرب عنصر تفاعل أمام اللاعب ويعلن عنه في المخزن. */
export function InteractionSystem() {
  const acc = useRef(0);

  useFrame((_, delta) => {
    acc.current += delta;
    if (acc.current < 0.07) return;
    acc.current = 0;

    const gs = useGameStore.getState();
    if (gs.phase !== 'playing' || gs.focus || gs.overlay !== 'none') {
      if (gs.activeInteraction) gs.setActiveInteraction(null);
      return;
    }

    const fx = -Math.sin(playerState.yaw);
    const fz = -Math.cos(playerState.yaw);

    let bestId: string | null = null;
    let bestLabel = '';
    let bestKind: 'door' | 'phone' | 'inspect' | 'pickup' | 'box' = 'inspect';
    let bestScore = -Infinity;

    for (const entry of getRegistry()) {
      const def = entry.get();
      if (def.enabled === false) continue;
      const dx = def.position[0] - playerState.x;
      const dz = def.position[2] - playerState.z;
      const dist = Math.hypot(dx, dz);
      const radius = def.radius ?? INTERACTION.reach;
      if (dist > radius) continue;
      const dot = dist < 0.4 ? 1 : (dx * fx + dz * fz) / dist;
      if (dot < INTERACTION.minDot) continue;
      // الشيء القابل للفعل يتقدّم على مجرد «تفحّص» عند تقارب المسافة
      const kindBonus = def.kind === 'inspect' ? 0 : 0.06;
      const score = dot + kindBonus - dist / (radius * 5);
      if (score > bestScore) {
        bestScore = score;
        bestId = def.id;
        bestLabel = def.label;
        bestKind = def.kind;
      }
    }

    gs.setActiveInteraction(bestId ? { id: bestId, label: bestLabel, kind: bestKind } : null);
  });

  return null;
}

/** يُستدعى من لوحة المفاتيح أو زر اللمس */
export function triggerActiveInteraction(): void {
  const gs = useGameStore.getState();
  if (gs.overlay !== 'none') return;
  if (gs.phase === 'phone') return;
  if (gs.focus) {
    gs.setFocus(null);
    return;
  }
  if (gs.phase !== 'playing') return;
  if (gs.activeInteraction) {
    triggerInteraction(gs.activeInteraction.id);
  }
}
