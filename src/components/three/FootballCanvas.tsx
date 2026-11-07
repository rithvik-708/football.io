"use client";

import { useRef, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { Football, type BallTargets, type DragInput } from "./Football";
import { useReducedMotion } from "@/hooks/useMediaQuery";

export type FootballCanvasProps = {
  /** Render loop runs only while true (pass in-view state). */
  active: boolean;
  variant?: "hero" | "showcase";
  targets?: RefObject<BallTargets>;
  label?: string;
};

const DRAG_SPEED = 0.009;

/**
 * Canvas + studio lighting + drag layer. Loaded lazily (ssr: false) via
 * <LazyFootball>; never imported directly by sections.
 */
export default function FootballCanvas({
  active,
  variant = "hero",
  targets,
  label = "STAG match ball, drag to spin",
}: FootballCanvasProps) {
  const reduced = useReducedMotion();
  const drag = useRef<DragInput>({ x: 0, y: 0, dragging: false });
  const last = useRef({ x: 0, y: 0 });

  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    drag.current.dragging = true;
    last.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current.dragging) return;
    drag.current.x += (e.clientX - last.current.x) * DRAG_SPEED;
    drag.current.y += (e.clientY - last.current.y) * DRAG_SPEED;
    last.current = { x: e.clientX, y: e.clientY };
  };
  const onUp = () => {
    drag.current.dragging = false;
  };

  return (
    <div
      role="img"
      aria-label={label}
      className="h-full w-full cursor-grab select-none active:cursor-grabbing"
      style={{ touchAction: "pan-y" }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onLostPointerCapture={onUp}
    >
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 5.2], fov: 30 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.25} />
        <directionalLight position={[3, 4, 5]} intensity={2.4} />
        <directionalLight position={[-4, -1.5, -3]} intensity={4} color="#c7ff00" />
        <Environment resolution={256} environmentIntensity={0.7}>
          <Lightformer form="rect" intensity={3} position={[0, 4, 2]} scale={[8, 2, 1]} />
          <Lightformer form="rect" intensity={1.5} position={[-5, 0, 1]} rotation-y={Math.PI / 2} scale={[6, 1, 1]} />
          <Lightformer form="ring" intensity={2} color="#c7ff00" position={[5, -1, -2]} scale={2} />
        </Environment>
        <Football
          reduced={reduced}
          drag={drag}
          targets={targets}
          tilt={variant === "hero"}
          float={variant === "hero"}
          idleSpin={variant === "hero" ? 0.35 : 0.15}
        />
      </Canvas>
    </div>
  );
}
