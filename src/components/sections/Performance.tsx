"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import { images, performanceVideo } from "@/lib/assets";
import { performance } from "@/lib/content";
import { useReducedMotion } from "@/hooks/useMediaQuery";
import { Counter } from "@/components/ui/Counter";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ScrubVideo } from "@/components/performance/ScrubVideo";

/**
 * Tall scroll track with a sticky full-screen stage. Scroll drives video
 * playback (or, until a video is supplied, a slow zoom over the poster) plus
 * the headline, copy and stats.
 */
export function Performance() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.ok, () => {
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.6 },
          })
          .fromTo("[data-media]", { scale: 1.35 }, { scale: 1, duration: 1 }, 0)
          .from("[data-line]", { yPercent: 110, stagger: 0.12, duration: 0.2, ease: "power2.out" }, 0.04)
          .from("[data-copy]", { autoAlpha: 0, y: 30, duration: 0.15 }, 0.42)
          .from("[data-stat]", { autoAlpha: 0, y: 40, stagger: 0.05, duration: 0.15 }, 0.55)
          .fromTo("[data-progress]", { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);
      });
    },
    { scope: root },
  );

  return (
    <section
      id="performance"
      ref={root}
      aria-labelledby="perf-heading"
      className="relative h-[300svh] motion-reduce:h-auto"
    >
      <div className="sticky top-0 h-svh min-h-150 overflow-hidden">
        <div data-media className="absolute inset-0 will-change-transform">
          <Image
            src={images.player}
            alt=""
            fill
            sizes="100vw"
            placeholder="blur"
            className="object-cover object-[50%_85%] brightness-[0.45] contrast-[1.1] saturate-[0.6]"
          />
          {performanceVideo && !reduced && (
            <ScrubVideo
              sources={performanceVideo}
              trigger={root}
              className="absolute inset-0 h-full w-full object-cover brightness-[0.55]"
            />
          )}
        </div>
        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink via-ink/30 to-ink/60" />

        {!performanceVideo && process.env.NODE_ENV === "development" && (
          <p className="absolute right-5 top-24 z-10 rounded-full border border-accent/50 px-3 py-1 text-[0.65rem] uppercase tracking-[0.2em] text-accent md:right-10">
            Video placeholder — see lib/assets.ts
          </p>
        )}

        <div className="relative flex h-full flex-col justify-between px-5 pb-8 pt-28 md:px-10 md:pb-12 md:pt-32">
          <div>
            <SectionLabel index="03">{performance.label}</SectionLabel>
            <h2 id="perf-heading" className="mt-8 font-display text-display leading-[0.86]">
              {performance.lines.map((line, i) => (
                <span key={line} className="reveal-line block">
                  <span data-line className={`block ${i === performance.lines.length - 1 ? "text-accent" : ""}`}>
                    {line}
                  </span>
                </span>
              ))}
            </h2>
            <p data-copy className="mt-8 max-w-md text-base leading-relaxed text-white/75 md:text-lg">
              {performance.body}
            </p>
          </div>

          <dl className="grid grid-cols-3 gap-4 border-t border-line pt-6 md:gap-8 md:pt-8">
            {performance.stats.map((s) => (
              <div key={s.label} data-stat className="flex flex-col">
                <dt className="order-2 mt-2 text-[0.65rem] uppercase leading-snug tracking-[0.2em] text-muted md:text-xs">
                  {s.label}
                </dt>
                <dd className="font-display text-[clamp(1.75rem,6vw,5.5rem)] leading-none">
                  <Counter
                    value={s.value}
                    decimals={s.decimals}
                    prefix={s.prefix}
                    suffix={s.suffix}
                    trigger="#performance"
                    start="45% top"
                  />
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <span
          data-progress
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-accent motion-reduce:hidden"
        />
      </div>
    </section>
  );
}
