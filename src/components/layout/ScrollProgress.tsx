"use client";

import { useEffect, useRef } from "react";

/** Thin page-progress line at the top edge. One passive listener, rAF-throttled. */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      if (ref.current) ref.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden
      style={{
        position: "fixed",
        left: 0,
        right: 0,
        top: "env(safe-area-inset-top, 0px)",
        height: 2,
        zIndex: 101,
        transformOrigin: "0 50%",
        transform: "scaleX(0)",
        background: "linear-gradient(90deg, var(--accent), var(--accent-2))",
        pointerEvents: "none",
      }}
    />
  );
}
