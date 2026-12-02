"use client";

import { useEffect, useRef } from "react";
import styles from "./Cursor.module.css";

/**
 * Dot + lagging ring. The loop only runs for fine pointers with motion
 * allowed, and the native cursor is hidden (via `html.has-cursor`) only then.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!mq.matches) return;
    const root = document.documentElement;
    root.classList.add("has-cursor");
    const pos = { x: -100, y: -100 };
    const lag = { x: -100, y: -100 };
    let raf = 0;
    let visible = false;

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible) {
        visible = true;
        lag.x = pos.x;
        lag.y = pos.y;
        ring.current?.classList.add(styles.on);
        dot.current?.classList.add(styles.on);
      }
      const t = e.target as Element | null;
      const text = t?.closest('input, textarea, [data-cursor="text"]');
      const hot = t?.closest('a, button, [role="button"], [data-cursor="link"]');
      ring.current?.classList.toggle(styles.hot, !!hot && !text);
      ring.current?.classList.toggle(styles.text, !!text);
    };
    const leave = () => {
      visible = false;
      ring.current?.classList.remove(styles.on);
      dot.current?.classList.remove(styles.on);
    };
    const tick = () => {
      lag.x += (pos.x - lag.x) * 0.18;
      lag.y += (pos.y - lag.y) * 0.18;
      if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${lag.x}px, ${lag.y}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      root.classList.remove("has-cursor");
    };
  }, []);

  return (
    <>
      <div ref={ring} className={styles.ring} aria-hidden />
      <div ref={dot} className={styles.dot} aria-hidden />
    </>
  );
}
