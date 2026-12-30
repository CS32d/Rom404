/**
 * خريطة غرفة المعيشة + الممر القصير (المرحلة الثانية).
 * كل الأرقام هنا بالمتر، والمحور Y للأعلى، والشمال هو -Z.
 */
export interface Span {
  x1: number;
  x2: number;
}

export const ROOM = {
  minX: -4,
  maxX: 4,
  minZ: -3.6,
  maxZ: 3.6,
  height: 2.8,
  wallThickness: 0.16,
} as const;

export const HALL = {
  minX: -2.6,
  maxX: -0.4,
  minZ: -6.6,
  maxZ: -3.6,
  height: 2.6,
} as const;

/** فتحة باب الممر في الجدار الشمالي */
export const HALL_DOORWAY = { x1: -1.9, x2: -0.7, height: 2.1, z: ROOM.minZ } as const;

/** الباب الرئيسي في الجدار الجنوبي */
export const FRONT_DOORWAY = { x1: 0.6, x2: 1.6, height: 2.15, z: ROOM.maxZ } as const;

/** نافذة الجدار الشرقي */
export const WINDOW = { z1: -0.9, z2: 0.9, sill: 0.95, top: 2.25, x: ROOM.maxX } as const;

/** باب الممر في نهاية الرواق (مقفل في هذه المرحلة) */
export const HALL_END_DOOR = { x1: -2.0, x2: -1.0, height: 2.1, z: HALL.minZ } as const;

export const SPAWN = { x: 0.7, z: 2.5, yaw: 0.18, pitch: -0.03 } as const;

export const PHONE_POSITION: [number, number, number] = [3.06, 0.63, 0.52];

export const DOOR_IDS = {
  hall: 'door-hall',
  hallEnd: 'door-hall-end',
  front: 'door-front',
} as const;
