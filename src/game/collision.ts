/**
 * عالم التصادم: صناديق محاذية للمحاور (AABB) + لاعب على شكل دائرة.
 * الحركة تُحلّ على كل محور على حدة، وهذا يعطي انزلاقاً طبيعياً على الجدران.
 */
export interface Box {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** false = صندوق معطّل (مثل جزء جدار مرتفع فوق باب) */
  active?: boolean;
}

export interface ColliderEntry {
  id: string;
  box: Box;
}

const colliders = new Map<string, Box>();

export function setCollider(id: string, box: Box): void {
  colliders.set(id, box);
}

export function removeCollider(id: string): void {
  colliders.delete(id);
}

export function getColliders(): ColliderEntry[] {
  return Array.from(colliders.entries()).map(([id, box]) => ({ id, box }));
}

export function clearColliders(): void {
  colliders.clear();
}

export function boxFromCenter(cx: number, cz: number, width: number, depth: number): Box {
  return {
    minX: cx - width / 2,
    maxX: cx + width / 2,
    minZ: cz - depth / 2,
    maxZ: cz + depth / 2,
  };
}

function overlaps(x: number, z: number, r: number, b: Box): boolean {
  if (b.active === false) return false;
  const cx = Math.min(Math.max(x, b.minX), b.maxX);
  const cz = Math.min(Math.max(z, b.minZ), b.maxZ);
  const dx = x - cx;
  const dz = z - cz;
  return dx * dx + dz * dz < r * r;
}

/* ------------------------- صناديق مائلة (الأبواب) ------------------------- */
export interface Obb {
  cx: number;
  cz: number;
  halfW: number;
  halfD: number;
  rot: number;
}

const obbs = new Map<string, Obb>();

export function setObb(id: string, obb: Obb): void {
  obbs.set(id, obb);
}

export function removeObb(id: string): void {
  obbs.delete(id);
}

export function getObbs(): Array<{ id: string; obb: Obb }> {
  return Array.from(obbs.entries()).map(([id, obb]) => ({ id, obb }));
}

export interface ObbResolution {
  x: number;
  z: number;
  hit: boolean;
  nx: number;
  nz: number;
}

/**
 * يدفع دائرة اللاعب خارج أي صندوق مائل (باب يدور).
 * التصادم محسوب في إطار الباب المحلي، لذلك الباب الدوّار يدفع اللاعب جانباً
 * بدل أن يحجزه داخل صندوق محاذٍ للمحاور.
 */
export function resolveObbs(x: number, z: number, radius: number): ObbResolution {
  let px = x;
  let pz = z;
  let hit = false;
  let nx = 0;
  let nz = 0;

  for (const o of obbs.values()) {
    const cs = Math.cos(o.rot);
    const sn = Math.sin(o.rot);
    const dx = px - o.cx;
    const dz = pz - o.cz;
    const lx = dx * cs - dz * sn;
    const lz = dx * sn + dz * cs;

    const closeX = Math.min(Math.max(lx, -o.halfW), o.halfW);
    const closeZ = Math.min(Math.max(lz, -o.halfD), o.halfD);
    const ox0 = lx - closeX;
    const oz0 = lz - closeZ;
    const dist = Math.hypot(ox0, oz0);

    if (dist >= radius) continue;

    let ux: number;
    let uz: number;
    let push: number;

    if (dist < 1e-6) {
      const penX = o.halfW - Math.abs(lx);
      const penZ = o.halfD - Math.abs(lz);
      if (penX < penZ) {
        ux = lx >= 0 ? 1 : -1;
        uz = 0;
        push = penX + radius;
      } else {
        ux = 0;
        uz = lz >= 0 ? 1 : -1;
        push = penZ + radius;
      }
    } else {
      ux = ox0 / dist;
      uz = oz0 / dist;
      push = radius - dist;
    }

    const wpx = ux * push;
    const wpz = uz * push;
    px += wpx * cs + wpz * sn;
    pz += -wpx * sn + wpz * cs;
    nx = ux * cs + uz * sn;
    nz = -ux * sn + uz * cs;
    hit = true;
  }

  return { x: px, z: pz, hit, nx, nz };
}

export interface MoveResult {
  x: number;
  z: number;
  blockedX: boolean;
  blockedZ: boolean;
}

/** يحرّك اللاعب بمقدار (dx, dz) ويصفّر المحور المسدود. */
export function resolveMove(x: number, z: number, dx: number, dz: number, radius: number): MoveResult {
  let nx = x;
  let nz = z;
  let blockedX = false;
  let blockedZ = false;

  if (dx !== 0) {
    nx = x + dx;
    for (const box of colliders.values()) {
      if (overlaps(nx, nz, radius, box)) {
        nx = dx > 0 ? Math.min(nx, box.minX - radius) : Math.max(nx, box.maxX + radius);
        blockedX = true;
      }
    }
    // لا تسمح للتصحيح بدفع اللاعب إلى داخل صندوق آخر
    for (const box of colliders.values()) {
      if (overlaps(nx, nz, radius, box)) {
        nx = x;
        blockedX = true;
      }
    }
  }

  if (dz !== 0) {
    nz = z + dz;
    for (const box of colliders.values()) {
      if (overlaps(nx, nz, radius, box)) {
        nz = dz > 0 ? Math.min(nz, box.minZ - radius) : Math.max(nz, box.maxZ + radius);
        blockedZ = true;
      }
    }
    for (const box of colliders.values()) {
      if (overlaps(nx, nz, radius, box)) {
        nz = z;
        blockedZ = true;
      }
    }
  }

  return { x: nx, z: nz, blockedX, blockedZ };
}

/** هل هذه النقطة داخل أي جسم صلب؟ (للتحقق من نقطة الظهور) */
export function isBlocked(x: number, z: number, radius: number): boolean {
  for (const box of colliders.values()) {
    if (overlaps(x, z, radius, box)) return true;
  }
  return false;
}
