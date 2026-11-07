"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { scrollToY } from "@/lib/scroll";
import { engineering, type SpecKey } from "@/lib/content";
import { RevealText } from "@/components/ui/RevealText";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { LazyFootball } from "@/components/three/LazyFootball";
import type { BallTargets } from "@/components/three/Football";

const { specs } = engineering;

/** Ball orientation + highlight for each spec. */
const POSES: Record<SpecKey, { yaw: number; pitch: number }> = {
  seams: { yaw: 0.5, pitch: 0.35 },
  skin: { yaw: 1.9, pitch: -0.25 },
  core: { yaw: 3.3, pitch: 0.1 },
  balance: { yaw: 4.7, pitch: 0.55 },
};

const PIN_QUERY = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";

export function Engineering() {
  const root = useRef<HTMLElement>(null);
  const readout = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const targets = useRef<BallTargets>({ seams: 1, skin: 0, core: 0, balance: 0, ...POSES.seams });

  // Pin on desktop and let scroll progress pick the active spec.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(PIN_QUERY, () => {
        trigger.current = ScrollTrigger.create({
          trigger: "[data-pin]",
          pin: true,
          start: "top top",
          end: `+=${specs.length * 70}%`,
          onUpdate: (self) => {
            const i = Math.min(specs.length - 1, Math.floor(self.progress * specs.length));
            if (i !== activeRef.current) {
              activeRef.current = i;
              setActive(i);
            }
          },
        });
        return () => {
          trigger.current = null;
        };
      });
    },
    { scope: root },
  );

  // Push the active spec into the 3D ball and animate the readout.
  useEffect(() => {
    const spec = specs[active];
    Object.assign(targets.current, {
      seams: spec.key === "seams" ? 1 : 0,
      skin: spec.key === "skin" ? 1 : 0,
      core: spec.key === "core" ? 1 : 0,
      balance: spec.key === "balance" ? 1 : 0,
      ...POSES[spec.key],
    });
    if (readout.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(
        readout.current.children,
        { yPercent: 60, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, stagger: 0.06, duration: 0.9, overwrite: true },
      );
    }
  }, [active]);

  const select = (i: number) => {
    activeRef.current = i;
    setActive(i);
    const st = trigger.current;
    if (st) scrollToY(st.start + ((i + 0.5) / specs.length) * (st.end - st.start));
  };

  const spec = specs[active];

  return (
    <section id="engineering" ref={root} aria-labelledby="eng-heading" className="relative">
      <div
        data-pin
        className="grid gap-12 px-5 py-28 md:h-svh md:grid-cols-12 md:items-center md:gap-8 md:px-10 md:py-0"
      >
        <div className="md:col-span-5">
          <SectionLabel index="02">{engineering.label}</SectionLabel>
          <RevealText
            as="h2"
            id="eng-heading"
            text={engineering.heading}
            className="mt-8 font-display text-title leading-[0.9]"
          />

          <ol className="mt-10 border-t border-line md:mt-14">
            {specs.map((s, i) => {
              const on = i === active;
              return (
                <li key={s.key} className="border-b border-line">
                  <button
                    type="button"
                    onClick={() => select(i)}
                    aria-expanded={on}
                    aria-controls={`spec-${s.key}`}
                    className="group flex min-h-16 w-full items-center gap-5 py-4 text-left"
                  >
                    <span
                      className={`text-xs tabular-nums tracking-[0.2em] transition-colors ${on ? "text-accent" : "text-muted"}`}
                    >
                      0{i + 1}
                    </span>
                    <span
                      className={`flex-1 text-lg font-medium transition-colors md:text-xl ${on ? "text-fg" : "text-white/55 group-hover:text-fg"}`}
                    >
                      {s.title}
                    </span>
                    <span
                      aria-hidden
                      className={`h-px transition-all duration-700 ease-expo ${on ? "w-10 bg-accent" : "w-4 bg-white/30"}`}
                    />
                  </button>
                  <div
                    id={`spec-${s.key}`}
                    className={`grid transition-[grid-template-rows] duration-700 ease-expo ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                  >
                    <p className="overflow-hidden pl-11 text-sm leading-relaxed text-muted md:text-base">
                      <span className="block pb-6">{s.body}</span>
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="relative flex items-center justify-center md:col-span-7 md:h-full">
          {/* Readout behind the ball */}
          <div
            ref={readout}
            aria-live="polite"
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
          >
            <span className="text-outline font-display text-[38vw] leading-none text-white/15 md:text-[19vw]">
              {spec.value}
            </span>
            <span className="mt-2 text-xs uppercase tracking-[0.3em] text-accent">{spec.unit}</span>
          </div>
          <LazyFootball
            variant="showcase"
            targets={targets}
            label="STAG match ball, highlighting the selected specification. Drag to spin."
            className="relative size-[min(88vw,26rem)] md:size-[min(42vw,68svh)]"
          />
        </div>
      </div>
    </section>
  );
}
