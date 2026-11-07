"use client";

import { useEffect, useRef } from "react";
import { getImageProps } from "next/image";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import { trackPointer, pointer } from "@/lib/pointer";
import { images } from "@/lib/assets";
import { hero } from "@/lib/content";
import { LazyFootball } from "@/components/three/LazyFootball";

/** Art-directed background: wide stadium on desktop, tall crop on mobile. */
function HeroBackground() {
  const common = { alt: "", fill: true, quality: 75, fetchPriority: "high" as const, sizes: "100vw" };
  const {
    props: { srcSet: desktop },
  } = getImageProps({ ...common, src: images.stadiumWide });
  const {
    props: { srcSet: mobile, ...rest },
  } = getImageProps({ ...common, src: images.stadiumTall });

  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={desktop} sizes="100vw" />
      <source media="(max-width: 767px)" srcSet={mobile} sizes="100vw" />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps */}
      <img {...rest} className="object-cover brightness-[0.42] saturate-[0.75]" />
    </picture>
  );
}

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => trackPointer(), []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION.ok, () => {
        // Entrance
        const tl = gsap.timeline({ delay: 0.1 });
        tl.fromTo("[data-bg]", { scale: 1.3, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 2.4, ease: "power2.out" })
          .fromTo(
            "[data-letter]",
            { yPercent: 108, autoAlpha: 1 },
            { yPercent: 0, stagger: 0.085, duration: 1.5 },
            0.35,
          )
          .fromTo(
            "[data-ball]",
            { scale: 0.35, autoAlpha: 0, rotate: -50 },
            { scale: 1, autoAlpha: 1, rotate: 0, duration: 2 },
            0.75,
          )
          .fromTo("[data-fade]", { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.09 }, 1.15);

        // Pointer parallax — three depths
        const layers = [
          { sel: "[data-depth='bg']", amt: -18 },
          { sel: "[data-depth='word']", amt: 26 },
          { sel: "[data-depth='ball']", amt: 48 },
        ].map(({ sel, amt }) => ({
          amt,
          x: gsap.quickTo(sel, "x", { duration: 1.1, ease: "power3.out" }),
          y: gsap.quickTo(sel, "y", { duration: 1.1, ease: "power3.out" }),
        }));
        const tick = () => {
          for (const l of layers) {
            l.x(pointer.x * l.amt);
            l.y(-pointer.y * l.amt * 0.6);
          }
        };
        gsap.ticker.add(tick);

        // Scroll-out
        gsap
          .timeline({
            scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
            defaults: { ease: "none" },
          })
          .to("[data-depth='bg']", { scale: 1.15 }, 0)
          .to("[data-depth='word']", { yPercent: -22, autoAlpha: 0.15 }, 0)
          .to("[data-depth='ball']", { yPercent: 38 }, 0)
          .to("[data-scroll-fade]", { autoAlpha: 0 }, 0);

        return () => gsap.ticker.remove(tick);
      });

      mm.add(MOTION.reduce, () => {
        gsap.set("[data-letter]", { autoAlpha: 1 });
        gsap.fromTo("[data-bg], [data-ball], [data-fade]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 });
      });
    },
    { scope: root },
  );

  return (
    <section
      id="top"
      ref={root}
      aria-label="STAG match ball"
      className="relative h-svh min-h-150 overflow-hidden"
    >
      {/* Background */}
      <div data-depth="bg" className="absolute -inset-[6%]">
        <div data-bg data-intro className="absolute inset-0 opacity-0">
          <HeroBackground />
        </div>
      </div>
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_25%,var(--color-ink)_92%)]"
      />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-b from-transparent to-ink" />

      {/* Giant wordmark */}
      <div data-depth="word" className="absolute inset-0 flex items-center justify-center">
        <div className="relative -translate-y-[4%]">
          <p
            data-fade
            data-intro
            className="absolute -top-[0.2em] left-[0.4em] font-display text-[clamp(1.5rem,4vw,4.5rem)] text-accent opacity-0 md:-top-[0.4em]"
          >
            {hero.eyebrow}
          </p>
          <h1 aria-label={hero.title} className="flex font-display text-mega leading-[0.8] tracking-[-0.025em]">
            {hero.title.split("").map((ch, i) => (
              <span key={i} aria-hidden className="reveal-line">
                <span data-letter data-intro className="inline-block opacity-0">
                  {ch}
                </span>
              </span>
            ))}
          </h1>
        </div>
      </div>

      {/* 3D ball */}
      <div data-depth="ball" className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div data-ball data-intro className="relative opacity-0">
          <div
            aria-hidden
            className="absolute -bottom-[8%] left-1/2 h-[12%] w-[55%] -translate-x-1/2 rounded-[50%] bg-accent/25 blur-3xl"
          />
          <LazyFootball
            variant="hero"
            className="pointer-events-auto relative size-[min(82vw,58svh)] md:size-[min(44vw,70svh)]"
          />
        </div>
      </div>

      {/* Bottom bar */}
      <div
        data-scroll-fade
        className="absolute inset-x-0 bottom-0 grid grid-cols-2 items-end gap-6 px-5 pb-7 md:grid-cols-3 md:px-10 md:pb-10"
      >
        <p data-fade data-intro className="max-w-56 text-sm leading-relaxed text-white/75 opacity-0 md:text-base">
          {hero.tagline}
        </p>
        <div data-fade data-intro className="hidden flex-col items-center gap-3 opacity-0 md:flex">
          <span className="text-[0.65rem] uppercase tracking-[0.3em] text-muted">Scroll</span>
          <span aria-hidden className="relative h-12 w-px overflow-hidden bg-line">
            <span className="animate-scroll-cue absolute inset-0 bg-accent" />
          </span>
        </div>
        <ul
          data-fade
          data-intro
          className="justify-self-end text-right text-[0.7rem] uppercase leading-6 tracking-[0.25em] text-muted opacity-0"
        >
          {hero.meta.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
