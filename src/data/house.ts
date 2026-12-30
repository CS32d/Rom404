/**
 * مخطط البيت — مصدر واحد للحقيقة: الحدود، الفتحات، والأرضيات.
 * كل الأرقام بالمتر. الشمال = -Z، والشرق = +X.
 */
export interface Bounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
  /** منسوب الأرضية */
  y?: number;
}

export type Side = 'north' | 'south' | 'east' | 'west';

export interface Opening {
  side: Side;
  /** المدى على المحور الموازي للجدار */
  a: number;
  b: number;
  /** ارتفاع الفتحة */
  top: number;
  /** ارتفاع العتبة (لنافذة) */
  bottom?: number;
  kind: 'door' | 'window' | 'arch';
}

export interface RoomDef {
  id: string;
  bounds: Bounds;
  openings: Opening[];
  floor: 'wood' | 'tile' | 'stone' | 'concrete';
  wall: 'plaster' | 'tile' | 'stone' | 'wood';
  label: string;
}

export const ROOMS: Record<string, RoomDef> = {
  living: {
    id: 'living',
    bounds: { minX: -4, maxX: 4, minZ: -3.6, maxZ: 3.6, height: 2.8 },
    openings: [
      { side: 'north', a: -1.9, b: -0.7, top: 2.1, kind: 'door' },
      { side: 'south', a: 0.6, b: 1.6, top: 2.15, kind: 'door' },
      { side: 'east', a: -0.9, b: 0.9, top: 2.25, bottom: 0.95, kind: 'window' },
    ],
    floor: 'wood',
    wall: 'plaster',
    label: 'غرفة المعيشة',
  },
  corridor: {
    id: 'corridor',
    bounds: { minX: -2.6, maxX: -0.4, minZ: -9.4, maxZ: -3.6, height: 2.6 },
    openings: [
      { side: 'south', a: -1.9, b: -0.7, top: 2.1, kind: 'door' },
      { side: 'west', a: -6.9, b: -5.5, top: 2.1, kind: 'door' },
      { side: 'east', a: -8.1, b: -6.7, top: 2.1, kind: 'door' },
      { side: 'north', a: -2.2, b: -0.8, top: 2.1, kind: 'arch' },
    ],
    floor: 'wood',
    wall: 'plaster',
    label: 'الممر',
  },
  kitchen: {
    id: 'kitchen',
    bounds: { minX: -6.9, maxX: -2.6, minZ: -8.6, maxZ: -4.4, height: 2.7 },
    openings: [
      { side: 'east', a: -6.9, b: -5.5, top: 2.1, kind: 'door' },
      { side: 'north', a: -6.2, b: -4.6, top: 2.2, bottom: 1.05, kind: 'window' },
    ],
    floor: 'tile',
    wall: 'tile',
    label: 'المطبخ',
  },
  bedroom: {
    id: 'bedroom',
    bounds: { minX: -0.4, maxX: 2.8, minZ: -8.4, maxZ: -4.6, height: 2.6 },
    openings: [
      { side: 'west', a: -8.1, b: -6.7, top: 2.1, kind: 'door' },
      { side: 'east', a: -7.6, b: -5.8, top: 2.2, bottom: 1.0, kind: 'window' },
    ],
    floor: 'wood',
    wall: 'plaster',
    label: 'غرفة النوم',
  },
  basement: {
    id: 'basement',
    bounds: { minX: -3.4, maxX: 3.4, minZ: -15.2, maxZ: -11.6, height: 2.3, y: -2.4 },
    openings: [
      { side: 'south', a: -1.9, b: -0.7, top: 2.1, kind: 'arch' },
      { side: 'east', a: -14.2, b: -12.6, top: 2.05, kind: 'door' },
    ],
    floor: 'concrete',
    wall: 'stone',
    label: 'القبو',
  },
  room404: {
    id: 'room404',
    bounds: { minX: 3.4, maxX: 7.6, minZ: -14.6, maxZ: -11.2, height: 2.3, y: -2.4 },
    openings: [{ side: 'west', a: -14.2, b: -12.6, top: 2.05, kind: 'door' }],
    floor: 'concrete',
    wall: 'wood',
    label: 'الغرفة 404',
  },
};

/** درج القبو: من الممر (y=0) إلى القبو (y=-2.4) */
export const STAIRS = {
  minX: -2.4,
  maxX: -0.6,
  zTop: -9.4,
  zBottom: -11.6,
  yTop: 0,
  yBottom: -2.4,
};

/** ارتفاع الأرضية عند نقطة — يدعم الدرج */
/** أي غرفة يقف فيها اللاعب الآن — تُستخدم لجوّ الصوت. */
export function roomAt(x: number, z: number, groundY: number): string {
  for (const r of Object.values(ROOMS)) {
    const b = r.bounds;
    if (x < b.minX || x > b.maxX || z < b.minZ || z > b.maxZ) continue;
    const deep = r.id === 'basement' || r.id === 'room404';
    if (deep === groundY < -0.5) return r.id;
  }
  return 'living';
}

export function groundHeightAt(x: number, z: number): number {
  if (x >= STAIRS.minX - 0.2 && x <= STAIRS.maxX + 0.2 && z <= STAIRS.zTop && z >= STAIRS.zBottom) {
    const t = (STAIRS.zTop - z) / (STAIRS.zTop - STAIRS.zBottom);
    return STAIRS.yTop + (STAIRS.yBottom - STAIRS.yTop) * t;
  }
  for (const room of Object.values(ROOMS)) {
    const b = room.bounds;
    if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) return b.y ?? 0;
  }
  return 0;
}

export const SPAWN_POINT = { x: 0.7, z: 2.5, yaw: 0.18, pitch: -0.03 };
