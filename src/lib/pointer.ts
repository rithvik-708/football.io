"use client";

/**
 * A single shared, normalized pointer (-1..1 on both axes, y up) fed by one
 * window listener. Read it inside rAF/useFrame loops — it never triggers
 * React renders.
 *
 * Desktop: mouse position. Touch: finger position while touching.
 * Android: device tilt as an ambient source (iOS needs a permission prompt,
 * which we deliberately don't show — touch drives the parallax there).
 */
export const pointer = { x: 0, y: 0, active: false };

let attached = 0;

function onMove(e: PointerEvent) {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
  pointer.active = true;
}

function onOrient(e: DeviceOrientationEvent) {
  if (e.gamma == null || e.beta == null) return;
  pointer.x = Math.max(-1, Math.min(1, e.gamma / 30));
  pointer.y = Math.max(-1, Math.min(1, -(e.beta - 45) / 30));
  pointer.active = true;
}

const needsPermission = () =>
  typeof DeviceOrientationEvent !== "undefined" &&
  "requestPermission" in DeviceOrientationEvent;

/** Ref-counted subscription. Returns an unsubscribe function. */
export function trackPointer() {
  if (typeof window === "undefined") return () => {};
  if (attached++ === 0) {
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    if (!needsPermission()) window.addEventListener("deviceorientation", onOrient, { passive: true });
  }
  return () => {
    if (--attached === 0) {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      window.removeEventListener("deviceorientation", onOrient);
    }
  };
}
