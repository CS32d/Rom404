import { useMemo } from 'react';
import * as THREE from 'three';
import { DOOR_IDS, HALL, HALL_DOORWAY, HALL_END_DOOR, FRONT_DOORWAY, ROOM, WINDOW } from '../data/livingRoom';
import { useGameStore } from '../store/gameStore';
import { useT } from '../hooks/useT';
import { Door } from './Door';
import { Phone } from './Phone';
import { RoomShell } from './Walls';
import { Armchair, Bookshelf, CeilingLamp, CoffeeTable, Fireplace, FloorLamp, Rug, SideTable, Sofa } from './Furniture';
import { ClockFocus, DustMotes, PhotoWall, Suitcase, TablePapers, WallClock, WindowUnit } from './Details';
import { Rain } from './Rain';
import { Lighting } from './Lighting';
import { FocusPoint } from '../interactions/FocusPoint';
import { Pickups } from './Pickups';

export function LivingRoom() {
  const t = useT();
  const quality = useGameStore((s) => s.settings.quality);
  const setFocus = useGameStore((s) => s.setFocus);
  const visitorStage = useGameStore((s) => s.visitorStage);

  const rainCount = useMemo(() => (quality === 'low' ? 380 : quality === 'medium' ? 780 : 1200), [quality]);

  return (
    <>
      <Lighting quality={quality} />
      <RoomShell />

      <Rug />
      <Sofa />
      <Armchair />
      <CoffeeTable />
      <SideTable />
      <Bookshelf />
      <Fireplace />
      <CeilingLamp />
      <FloorLamp />

      <WallClock />
      <PhotoWall />
      <TablePapers />
      <Suitcase />
      <WindowUnit quality={quality} />
      <Phone />
      <Pickups />

      <Rain count={rainCount} />
      <DustMotes count={quality === 'low' ? 90 : 200} />

      {/* الأبواب */}
      <Door
        id={DOOR_IDS.hall}
        hinge={[HALL_DOORWAY.x1, 0, ROOM.minZ]}
        baseRotation={0}
        width={HALL_DOORWAY.x2 - HALL_DOORWAY.x1}
        height={HALL_DOORWAY.height}
        openAngle={-1.78}
        labelOpen={t.interact.doorOpen}
        labelClose={t.interact.doorClose}
        labelLocked={t.interact.doorLocked}
      />
      <Door
        id={DOOR_IDS.front}
        hinge={[FRONT_DOORWAY.x2, 0, ROOM.maxZ]}
        baseRotation={Math.PI}
        width={FRONT_DOORWAY.x2 - FRONT_DOORWAY.x1}
        height={FRONT_DOORWAY.height}
        openAngle={0}
        locked
        labelOpen={t.interact.doorOpen}
        labelClose={t.interact.doorClose}
        labelLocked={visitorStage === 'knocking' ? t.interact.inspectVisitor : t.interact.doorLocked}
        onLocked={() => {
          const store = useGameStore.getState();
          if (store.visitorStage === 'knocking') {
            store.inspectVisitor();
            return;
          }
          setFocus({ id: 'door-front', caption: t.focus.frontDoor });
        }}
      />
      <Door
        id={DOOR_IDS.hallEnd}
        hinge={[HALL_END_DOOR.x1, 0, HALL_END_DOOR.z]}
        baseRotation={0}
        width={HALL_END_DOOR.x2 - HALL_END_DOOR.x1}
        height={HALL_END_DOOR.height}
        openAngle={0}
        locked
        labelOpen={t.interact.doorOpen}
        labelClose={t.interact.doorClose}
        labelLocked={t.interact.doorLocked}
        onLocked={() => setFocus({ id: 'door-hall-end', caption: t.focus.hallDoorLocked })}
      />

      {/* لمبة الممر */}
      <mesh position={[-1.5, 2.35, -5.2]}>
        <sphereGeometry args={[0.035, 10, 8]} />
        <meshStandardMaterial color="#ffe0b0" emissive="#ffbf7a" emissiveIntensity={2} toneMapped={false} />
      </mesh>

      {/* نقاط التفحّص */}
      <ClockFocus />
      <FocusPoint id="photos" position={[0.05, 1.68, ROOM.minZ + 0.2]} captionKey="photos" />
      <FocusPoint id="fireplace" position={[-3.4, 0.7, -2.35]} captionKey="fireplace" />
      <FocusPoint id="window" position={[WINDOW.x - 0.45, 1.6, 0]} captionKey="window" radius={2.6} />
      <FocusPoint id="suitcase" position={[2.06, 0.45, 3.1]} captionKey="suitcase" />
      <FocusPoint id="books" position={[2.4, 1.3, -3.2]} captionKey="books" />
      <FocusPoint id="lamp" position={[3.5, 1.5, 2.9]} captionKey="lamp" />
    </>
  );
}
