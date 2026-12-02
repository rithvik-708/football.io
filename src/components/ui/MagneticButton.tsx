"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import styles from "./MagneticButton.module.css";

type Props = {
  children: ReactNode;
  href: string;
  variant?: "solid" | "outline";
  download?: string;
  external?: boolean;
  ariaLabel?: string;
};

/**
 * Link-styled CTA that leans toward the cursor. Magnetism only runs on fine
 * pointers with motion allowed; everyone else gets a normal link.
 */
export function MagneticButton({ children, href, variant = "solid", download, external, ariaLabel }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      const label = labelRef.current;
      if (!el || !label) return;
      const mm = gsap.matchMedia();
      mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
        const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });
        const lxTo = gsap.quickTo(label, "x", { duration: 0.6, ease: "power3.out" });
        const lyTo = gsap.quickTo(label, "y", { duration: 0.6, ease: "power3.out" });
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          xTo(dx * 0.25);
          yTo(dy * 0.35);
          lxTo(dx * 0.1);
          lyTo(dy * 0.14);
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
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <a
      ref={ref}
      href={href}
      download={download}
      aria-label={ariaLabel}
      className={`${styles.btn} ${variant === "solid" ? styles.solid : styles.outline}`}
      data-cursor="link"
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      <span className={styles.fill} aria-hidden />
      <span ref={labelRef} className={styles.label}>
        {children}
      </span>
    </a>
  );
}
