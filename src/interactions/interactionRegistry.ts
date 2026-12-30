import { useEffect, useRef } from 'react';
import type { InteractionKind } from '../store/gameStore';

export interface InteractionDef {
  id: string;
  /** موضع التفاعل في العالم */
  position: [number, number, number];
  radius?: number;
  label: string;
  kind: InteractionKind;
  enabled?: boolean;
  run: () => void;
}

interface Entry {
  id: string;
  get: () => InteractionDef;
}

const registry = new Map<string, Entry>();

export function getRegistry(): Entry[] {
  return Array.from(registry.values());
}

export function triggerInteraction(id: string): boolean {
  const entry = registry.get(id);
  if (!entry) return false;
  const def = entry.get();
  if (def.enabled === false) return false;
  def.run();
  return true;
}

export function clearRegistry(): void {
  registry.clear();
}

/** تسجيل عنصر تفاعل — يُلغى تلقائياً عند إزالة المكوّن. */
export function useInteraction(def: InteractionDef): void {
  const ref = useRef(def);
  ref.current = def;
  const id = def.id;
  useEffect(() => {
    registry.set(id, { id, get: () => ref.current });
    return () => {
      registry.delete(id);
    };
  }, [id]);
}
