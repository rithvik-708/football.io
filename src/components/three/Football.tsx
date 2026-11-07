"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ballUniforms, createBallMaterial } from "./ballMaterial";
import { pointer } from "@/lib/pointer";

/** Spec highlight intensities (0..1) plus an optional orientation target. */
export type BallTargets = {
  seams: number;
  skin: number;
  core: number;
  balance: number;
  /** When set, the ball eases toward this orientation (radians). */
  yaw?: number;
  pitch?: number;
};

/**
 * Written by the DOM drag layer: running totals of pointer travel (radians).
 * The ball diffs them each frame, so it never has to write back.
 */
export type DragInput = { x: number; y: number; dragging: boolean };

type Props = {
  reduced: boolean;
  drag?: RefObject<DragInput>;
  targets?: RefObject<BallTargets>;
  /** Tilt toward the shared pointer. */
  tilt?: boolean;
  /** Idle spin speed (rad/s). */
  idleSpin?: number;
  float?: boolean;
};

const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
// Per-frame scratch objects (used synchronously, safe to share).
const targetQuat = new THREE.Quaternion();
const euler = new THREE.Euler();
const { damp } = THREE.MathUtils;

export function Football({ reduced, drag, targets, tilt = false, idleSpin = 0.35, float = true }: Props) {
  const tiltRef = useRef<THREE.Group>(null);
  const spinRef = useRef<THREE.Group>(null);
  const coreMat = useRef<THREE.MeshBasicMaterial>(null);
  const ballMesh = useRef<THREE.Mesh>(null);
  const vel = useRef({ x: 0, y: 0 });
  const consumed = useRef({ x: 0, y: 0 });

  const material = useMemo(() => createBallMaterial(), []);
  const geometry = useMemo(() => new THREE.SphereGeometry(1, 128, 96), []);
  const coreGeometry = useMemo(() => new THREE.IcosahedronGeometry(0.84, 3), []);

  useEffect(
    () => () => {
      material.dispose();
      geometry.dispose();
      coreGeometry.dispose();
    },
    [material, geometry, coreGeometry],
  );

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20);
    const spin = spinRef.current;
    const tiltGroup = tiltRef.current;
    if (!spin || !tiltGroup) return;

    // --- drag + inertia -------------------------------------------------
    const d = drag?.current;
    const v = vel.current;
    const c = consumed.current;
    if (d?.dragging) {
      v.x = d.x - c.x;
      v.y = d.y - c.y;
    } else {
      const k = Math.pow(0.93, dt * 60);
      v.x *= k;
      v.y *= k;
    }
    if (d) {
      c.x = d.x;
      c.y = d.y;
    }
    if (v.x || v.y) {
      spin.rotateOnWorldAxis(Y, v.x);
      spin.rotateOnWorldAxis(X, v.y);
    }

    // --- orientation target (showcase) or idle spin ----------------------
    const t = targets?.current;
    if (t?.yaw !== undefined) {
      const drift = reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.4) * 0.12;
      targetQuat.setFromEuler(euler.set(t.pitch ?? 0, t.yaw + drift, 0));
      spin.quaternion.slerp(targetQuat, 1 - Math.exp(-dt * 3));
    } else if (!reduced && !d?.dragging) {
      spin.rotateOnWorldAxis(Y, idleSpin * dt);
      spin.rotateOnWorldAxis(X, idleSpin * 0.25 * dt);
    }

    // --- pointer tilt + float -------------------------------------------
    if (tilt && !reduced) {
      tiltGroup.rotation.x = damp(tiltGroup.rotation.x, -pointer.y * 0.3, 4, dt);
      tiltGroup.rotation.y = damp(tiltGroup.rotation.y, pointer.x * 0.4, 4, dt);
      tiltGroup.position.x = damp(tiltGroup.position.x, pointer.x * 0.12, 3, dt);
    }
    if (float && !reduced) {
      tiltGroup.position.y = Math.sin(state.clock.elapsedTime * 1.1) * 0.07;
    }

    // --- spec highlights -------------------------------------------------
    const uniforms = ballMesh.current && ballUniforms(ballMesh.current.material as THREE.Material);
    if (t && uniforms) {
      uniforms.uSeam.value = damp(uniforms.uSeam.value, t.seams, 6, dt);
      uniforms.uSkin.value = damp(uniforms.uSkin.value, t.skin, 6, dt);
      uniforms.uCore.value = damp(uniforms.uCore.value, t.core, 6, dt);
      uniforms.uBalance.value = damp(uniforms.uBalance.value, t.balance, 6, dt);
      if (coreMat.current) coreMat.current.opacity = uniforms.uCore.value * 0.75;
    }
  });

  return (
    <group ref={tiltRef}>
      <group ref={spinRef} rotation={[0.35, -0.6, 0.1]}>
        <mesh geometry={coreGeometry} renderOrder={0}>
          <meshBasicMaterial ref={coreMat} color="#c7ff00" wireframe transparent opacity={0} depthWrite={false} />
        </mesh>
        <mesh ref={ballMesh} geometry={geometry} material={material} renderOrder={1} />
      </group>
    </group>
  );
}
