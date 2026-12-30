import { useMemo } from 'react';
import { ROOMS } from '../data/house';
import { useGameStore } from '../store/gameStore';
import { useT } from '../hooks/useT';
import { LivingRoom } from './LivingRoom';
import { Kitchen } from './Kitchen';
import { Stalker } from './Stalker';
import { Bedroom } from './Bedroom';
import { Basement } from './Basement';
import { Room404 } from './Room404';
import { RoomShell } from './RoomShell';
import { Door } from './Door';

/** البيت كاملاً: كل الغرف والأبواب التي تربطها */
export function House() {
  const t = useT();
  const setFocus = useGameStore((s) => s.setFocus);

  const corridor = ROOMS.corridor;
  const cabinetSolved = useGameStore((s) => s.cabinetSolved);
  const kitchenDoorZ = useMemo(() => [-6.9, -5.5] as const, []);
  const bedroomDoorZ = useMemo(() => [-8.1, -6.7] as const, []);

  return (
    <>
      <LivingRoom />
      <RoomShell room={corridor} />
      <Kitchen />
      {/* نهاية الممر: شيء واقف ما دمت ما تنظر إليه */}
      <Stalker spots={[[-1.5, 0, -9.0], [-2.2, 0, -8.2], [-0.8, 0, -8.6]]} />
      <Bedroom />
      <Basement />
      <Stalker spots={[[-2.6, -2.4, -13.6], [2.4, -2.4, -13.0], [0.4, -2.4, -14.2]]} minDistance={3.0} maxDistance={9} />
      <Room404 />

      {/* باب المطبخ */}
      <Door
        id="door-kitchen"
        hinge={[corridor.bounds.minX, 0, kitchenDoorZ[0]]}
        baseRotation={-Math.PI / 2}
        width={kitchenDoorZ[1] - kitchenDoorZ[0]}
        height={2.1}
        openAngle={-1.6}
        labelOpen={t.interact.doorOpen}
        labelClose={t.interact.doorClose}
        labelLocked={t.interact.doorLocked}
      />

      {/* باب غرفة النوم */}
      <Door
        id="door-bedroom"
        hinge={[corridor.bounds.maxX, 0, bedroomDoorZ[0]]}
        baseRotation={-Math.PI / 2}
        width={bedroomDoorZ[1] - bedroomDoorZ[0]}
        height={2.1}
        openAngle={1.6}
        locked={!cabinetSolved}
        labelOpen={t.interact.doorOpen}
        labelClose={t.interact.doorClose}
        labelLocked={t.interact.doorLocked}
      />

      {/* باب القبو: يحتاج المفتاح من درج المطبخ */}
      <Door
        id="door-basement"
        hinge={[-2.2, 0, corridor.bounds.minZ]}
        baseRotation={0}
        width={1.4}
        height={2.1}
        openAngle={-1.6}
        requires="key-basement"
        labelOpen={t.interact.doorOpen}
        labelClose={t.interact.doorClose}
        labelLocked={t.interact.doorLocked}
        onLocked={() => setFocus({ id: 'door-basement', caption: 'مقفل. المفتاح الكبير اللي بالحقيبة قد يكون له.' })}
      />

      {/* باب الغرفة 404 */}
      <Door
        id="door-404"
        hinge={[3.4, -2.4, -14.2]}
        baseRotation={-Math.PI / 2}
        width={1.6}
        height={2.05}
        openAngle={1.6}
        locked={!cabinetSolved}
        labelOpen={t.interact.doorOpen}
        labelClose={t.interact.doorClose}
        labelLocked={t.interact.doorLocked}
        onLocked={() => setFocus({ id: 'door-404', caption: 'الباب مقفل من الداخل بقفل قديم. خزانة الرسائل في القبو قد تكون المفتاح.' })}
      />

      {/* ضوء الممر */}
      <mesh position={[-1.5, 2.35, -5.4]}>
        <sphereGeometry args={[0.035, 10, 8]} />
        <meshStandardMaterial color="#ffe0b0" emissive="#ffbf7a" emissiveIntensity={2} toneMapped={false} />
      </mesh>
      <pointLight position={[-1.5, 2.2, -5.4]} color="#c9a06a" intensity={20} distance={7} decay={2} />
      <mesh position={[-1.5, 2.35, -8.6]}>
        <sphereGeometry args={[0.035, 10, 8]} />
        <meshStandardMaterial color="#ffe0b0" emissive="#ffbf7a" emissiveIntensity={1.4} toneMapped={false} />
      </mesh>
      <pointLight position={[-1.5, 2.2, -8.6]} color="#c9a06a" intensity={13} distance={6.5} decay={2} />
    </>
  );
}
