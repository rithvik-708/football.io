"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

type Props = {
  children: ReactNode;
  href?: string;
  variant?: "solid" | "outline";
  className?: string;
  onClick?: () => void;
};

/**
 * CTA that leans toward the cursor and fills on hover. Magnetism only runs on
 * fine pointers with motion allowed; touch users get a normal button.
 */
export function MagneticButton({ children, href, variant = "solid", className = "", onClick }: Props) {
  const ref = useRef<HTMLAnchorElement & HTMLButtonElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      const label = labelRef.current;
      if (!el || !label) return;
      const mm = gsap.matchMedia();
      mm.add("(hover: hover) and (prefers-reduced-motion: no-preference)", () => {
        const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
        const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });
        const lxTo = gsap.quickTo(label, "x", { duration: 0.6, ease: "power3.out" });
        const lyTo = gsap.quickTo(label, "y", { duration: 0.6, ease: "power3.out" });

        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          xTo(dx * 0.3);
          yTo(dy * 0.4);
          lxTo(dx * 0.12);
          lyTo(dy * 0.16);
        };
        const leave = () => {
          xTo(0);
          yTo(0);
          lxTo(0);
          lyTo(0);
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        };
      });
    },
    { scope: ref },
  );

  const base =
    "group relative inline-flex min-h-14 items-center justify-center overflow-hidden rounded-full px-9 text-sm font-semibold uppercase tracking-[0.18em] transition-colors duration-500";
  const look =
    variant === "solid"
      ? "bg-accent text-ink"
      : "border border-white/25 text-fg hover:border-accent hover:text-ink";

  const inner = (
    <>
      <span
        aria-hidden
        className={`absolute inset-0 translate-y-full rounded-full transition-transform duration-500 ease-expo group-hover:translate-y-0 ${
          variant === "solid" ? "bg-white" : "bg-accent"
        }`}
      />
      <span ref={labelRef} className="relative">
        {children}
      </span>
    </>
  );

  return href ? (
    <a ref={ref} href={href} className={`${base} ${look} ${className}`} onClick={onClick}>
      {inner}
    </a>
  ) : (
    <button ref={ref} type="button" className={`${base} ${look} ${className}`} onClick={onClick}>
      {inner}
    </button>
  );
}
