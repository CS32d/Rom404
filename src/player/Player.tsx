import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { INTERACTION, PLAYER } from '../game/constants';
import { clamp, consumeLook, input } from '../game/input';
import { resolveMove, resolveObbs } from '../game/collision';
import { groundHeightAt, roomAt } from '../data/house';
import { playerState } from './playerState';
import { useGameStore } from '../store/gameStore';
import { audio } from '../audio/AudioEngine';
import { getRegistry } from '../interactions/interactionRegistry';

const UP = new THREE.Vector3(0, 1, 0);

export function Player() {
  const { camera } = useThree();
  const blend = useRef(0);
  const stepAcc = useRef(0);
  const focusPos = useRef(new THREE.Vector3());
  const focusQuat = useRef(new THREE.Quaternion());
  const normalPos = useRef(new THREE.Vector3());
  const normalQuat = useRef(new THREE.Quaternion());
  const euler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const lookMatrix = useRef(new THREE.Matrix4());
  const anchorVec = useRef(new THREE.Vector3());
  const dirVec = useRef(new THREE.Vector3());

  useEffect(() => {
    camera.rotation.order = 'YXZ';
    camera.position.set(playerState.x, PLAYER.eyeHeight, playerState.z);
  }, [camera]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const gs = useGameStore.getState();
    const canControl = gs.phase === 'playing' && !gs.focus && gs.overlay === 'none';

    /* ---------------- النظر ---------------- */
    const look = consumeLook();
    if (canControl && (look.dx !== 0 || look.dy !== 0)) {
      const invert = gs.settings.invertY ? -1 : 1;
      playerState.yaw -= look.dx * PLAYER.lookSpeedMouse;
      playerState.pitch -= look.dy * PLAYER.lookSpeedMouse * invert;
      playerState.pitch = clamp(playerState.pitch, -PLAYER.pitchLimit, PLAYER.pitchLimit);
    }

    /* ---------------- الحركة ---------------- */
    let ix = 0;
    let iz = 0;
    if (canControl) {
      ix = clamp(input.keyRight + input.stickRight, -1, 1);
      iz = clamp(input.keyForward + input.stickForward, -1, 1);
    }
    const mag = Math.hypot(ix, iz);
    if (mag > 1) {
      ix /= mag;
      iz /= mag;
    }
    const running = canControl && input.run && mag > 0.12;
    const targetSpeed = running ? PLAYER.runSpeed : PLAYER.walkSpeed;

    const yaw = playerState.yaw;
    const fwdX = -Math.sin(yaw);
    const fwdZ = -Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    const tvx = (fwdX * iz + rightX * ix) * targetSpeed;
    const tvz = (fwdZ * iz + rightZ * ix) * targetSpeed;

    const rate = mag > 0.02 ? PLAYER.acceleration : PLAYER.deceleration;
    const k = 1 - Math.exp(-rate * dt);
    playerState.vx += (tvx - playerState.vx) * k;
    playerState.vz += (tvz - playerState.vz) * k;

    if (Math.abs(playerState.vx) < 0.0015) playerState.vx = 0;
    if (Math.abs(playerState.vz) < 0.0015) playerState.vz = 0;

    const moved = resolveMove(
      playerState.x,
      playerState.z,
      playerState.vx * dt,
      playerState.vz * dt,
      PLAYER.radius,
    );
    if (moved.blockedX) playerState.vx = 0;
    if (moved.blockedZ) playerState.vz = 0;

    const obb = resolveObbs(moved.x, moved.z, PLAYER.radius);
    if (obb.hit) {
      const vn = playerState.vx * obb.nx + playerState.vz * obb.nz;
      if (vn < 0) {
        playerState.vx -= vn * obb.nx;
        playerState.vz -= vn * obb.nz;
      }
    }
    playerState.x = obb.x;
    playerState.z = obb.z;

    const speed = Math.hypot(playerState.vx, playerState.vz);
    playerState.speed = speed;
    playerState.groundY = groundHeightAt(playerState.x, playerState.z);
    audio.setRoom(roomAt(playerState.x, playerState.z, playerState.groundY));

    /* ---------------- الخطوات ---------------- */
    if (speed > 0.25) {
      stepAcc.current += speed * dt;
      if (stepAcc.current >= PLAYER.stepDistance) {
        stepAcc.current -= PLAYER.stepDistance;
        audio.footstep(running);
      }
    } else {
      stepAcc.current = 0;
    }

    /* ---------------- اهتزاز المشي ---------------- */
    if (speed > 0.2) {
      playerState.bobPhase += dt * PLAYER.bobFrequency * (running ? 1.28 : 1) * Math.min(1.4, speed / 1.6);
    }
    const bobAmount = Math.min(1, speed / PLAYER.walkSpeed);
    const bobY = Math.sin(playerState.bobPhase) * PLAYER.bobAmplitude * bobAmount;
    const bobRoll = Math.cos(playerState.bobPhase * 0.5) * 0.0075 * bobAmount;
    const bobSide = Math.sin(playerState.bobPhase * 0.5) * PLAYER.bobSway * bobAmount;

    /* ---------------- الكاميرا ---------------- */
    const groundY = groundHeightAt(playerState.x, playerState.z);
    normalPos.current.set(
      playerState.x + Math.cos(playerState.yaw) * bobSide,
      groundY + PLAYER.eyeHeight + bobY,
      playerState.z - Math.sin(playerState.yaw) * bobSide,
    );
    euler.current.set(playerState.pitch, playerState.yaw, bobRoll);
    normalQuat.current.setFromEuler(euler.current);

    const focusTarget = gs.focus ? getRegistry().find((e) => e.id === gs.focus?.id) : undefined;
    if (focusTarget) {
      const def = focusTarget.get();
      anchorVec.current.set(def.position[0], def.position[1], def.position[2]);
      const dx = anchorVec.current.x - playerState.x;
      const dz = anchorVec.current.z - playerState.z;
      const dist = Math.hypot(dx, dz);
      const standOff = Math.min(INTERACTION.focusStandOff, Math.max(0.35, dist - 0.45));
      dirVec.current.set(dx, 0, dz);
      if (dist > 0.001) dirVec.current.multiplyScalar(1 / dist);
      focusPos.current.set(
        anchorVec.current.x - dirVec.current.x * standOff,
        Math.max(0.6, Math.min(PLAYER.eyeHeight + 0.15, anchorVec.current.y)),
        anchorVec.current.z - dirVec.current.z * standOff,
      );
      lookMatrix.current.lookAt(focusPos.current, anchorVec.current, UP);
      focusQuat.current.setFromRotationMatrix(lookMatrix.current);
      playerState.focused = true;
    } else {
      playerState.focused = false;
    }

    const blendTarget = focusTarget ? 1 : 0;
    blend.current += (blendTarget - blend.current) * (1 - Math.exp(-9 * dt));
    if (blend.current < 0.0015) blend.current = 0;

    if (blend.current > 0.0005 && focusTarget) {
      camera.position.lerpVectors(normalPos.current, focusPos.current, blend.current);
      camera.quaternion.slerpQuaternions(normalQuat.current, focusQuat.current, blend.current);
    } else {
      camera.position.copy(normalPos.current);
      camera.quaternion.copy(normalQuat.current);
    }

    void state;
  });

  return null;
}
