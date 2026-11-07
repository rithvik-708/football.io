"use client";

import { useRef } from "react";
import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { nav } from "@/lib/content";

/** Fixed top bar. Fades in after the hero intro; hides on scroll down. */
export function Nav() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION.ok, () => {
        gsap.fromTo(el, { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, delay: 1.5, duration: 1.2 });
        const show = gsap.quickTo(el, "yPercent", { duration: 0.5, ease: "power3.out" });
        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => show(self.direction === 1 && self.scroll() > 200 ? -110 : 0),
        });
      });
      mm.add(MOTION.reduce, () => {
        gsap.set(el, { autoAlpha: 1 });
      });
    },
    { scope: ref },
  );

  return (
    <header
      ref={ref}
      data-intro
      className="fixed inset-x-0 top-0 z-50 opacity-0 mix-blend-difference"
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex h-18 items-center justify-between px-5 md:h-22 md:px-10"
      >
        <a href="#top" className="font-display text-2xl tracking-wide md:text-3xl" aria-label="STAG — back to top">
          STAG
        </a>
        <ul className="hidden items-center gap-10 text-xs font-medium uppercase tracking-[0.22em] md:flex">
          {nav.map((item) => (
            <li key={item.href}>
              <a href={item.href} className="relative py-2 opacity-80 transition-opacity hover:opacity-100">
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href="#buy"
          className="inline-flex min-h-11 items-center rounded-full border border-white/40 px-5 text-xs font-semibold uppercase tracking-[0.2em] transition-colors hover:bg-white hover:text-black"
        >
          Pre-order
        </a>
      </nav>
    </header>
  );
}
