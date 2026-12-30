/** أرقام الحركة والكاميرا — مكان واحد لضبط الإحساس. */
export const PLAYER = {
  radius: 0.28,
  eyeHeight: 1.62,
  walkSpeed: 1.72,
  runSpeed: 3.05,
  acceleration: 6.4,
  deceleration: 9.2,
  lookSpeedMouse: 0.0022,
  lookSpeedTouch: 0.0032,
  pitchLimit: (85 * Math.PI) / 180,
  /** انزياح جانبي مع كل خطوة (إحساس بالوزن) */
  bobSway: 0.016,
  bobAmplitude: 0.026,
  bobFrequency: 8.0,
  stepDistance: 0.82,
} as const;

export const INTERACTION = {
  reach: 2.6,
  minDot: 0.55,
  focusStandOff: 1.0,
} as const;

export const CAMERA = {
  fov: 72,
  near: 0.04,
  far: 60,
} as const;
