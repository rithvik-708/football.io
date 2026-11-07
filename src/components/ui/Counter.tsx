"use client";

import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";

type Props = {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  /** ScrollTrigger trigger/start overrides (e.g. inside sticky layouts). */
  trigger?: string;
  start?: string;
};

const format = (n: number, decimals: number) => n.toFixed(decimals);

/**
 * Number that counts up when scrolled into view. Server-renders the final
 * value, so it is correct without JS and for reduced-motion users.
 */
export function Counter({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  className,
  trigger,
  start = "top 90%",
}: Props) {
  const numRef = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const el = numRef.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION.ok, () => {
      const state = { n: 0 };
      el.textContent = format(0, decimals);
      gsap.to(state, {
        n: value,
        duration: 2,
        ease: "power3.out",
        scrollTrigger: { trigger: trigger ?? el, start, once: true },
        onUpdate: () => {
          el.textContent = format(state.n, decimals);
        },
      });
      return () => {
        el.textContent = format(value, decimals);
      };
    });
  });

  return (
    <span className={className}>
      {prefix}
      <span ref={numRef} className="tabular-nums">
        {format(value, decimals)}
      </span>
      {suffix}
    </span>
  );
}
