import { SPAWN } from '../data/livingRoom';

export interface PlayerState {
  x: number;
  z: number;
  yaw: number;
  pitch: number;
  vx: number;
  vz: number;
  speed: number;
  bobPhase: number;
  travelled: number;
  groundY: number;
  focused: boolean;
  pointerLocked: boolean;
}

/** حالة اللاعب الحيّة — يقرأها المتحكم والاختبارات. */
export const playerState: PlayerState = {
  x: SPAWN.x,
  z: SPAWN.z,
  yaw: SPAWN.yaw,
  pitch: SPAWN.pitch,
  vx: 0,
  vz: 0,
  speed: 0,
  bobPhase: 0,
  travelled: 0,
  groundY: 0,
  focused: false,
  pointerLocked: false,
};

export function resetPlayerState(
  x: number = SPAWN.x,
  z: number = SPAWN.z,
  yaw: number = SPAWN.yaw,
  pitch: number = SPAWN.pitch,
): void {
  playerState.x = x;
  playerState.z = z;
  playerState.yaw = yaw;
  playerState.pitch = pitch;
  playerState.vx = 0;
  playerState.vz = 0;
  playerState.speed = 0;
  playerState.bobPhase = 0;
  playerState.travelled = 0;
  playerState.groundY = 0;
  playerState.focused = false;
}
