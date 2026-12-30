/** حالة الإدخال المشتركة — كائن واحد متغيّر، بلا إعادة رسم React. */
export const input = {
  keyForward: 0,
  keyRight: 0,
  stickForward: 0,
  stickRight: 0,
  run: false,
  lookDX: 0,
  lookDY: 0,
  keys: new Set<string>(),
};

export function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export function consumeLook(): { dx: number; dy: number } {
  const dx = input.lookDX;
  const dy = input.lookDY;
  input.lookDX = 0;
  input.lookDY = 0;
  return { dx, dy };
}

export function addLook(dx: number, dy: number): void {
  input.lookDX += dx;
  input.lookDY += dy;
}

export function resetInput(): void {
  input.keyForward = 0;
  input.keyRight = 0;
  input.stickForward = 0;
  input.stickRight = 0;
  input.run = false;
  input.lookDX = 0;
  input.lookDY = 0;
  input.keys.clear();
}

export function applyKeys(keys: Set<string>): void {
  let f = 0;
  let r = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) f += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) f -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) r += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) r -= 1;
  input.keyForward = f;
  input.keyRight = r;
}
