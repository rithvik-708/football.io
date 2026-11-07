"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import { images } from "@/lib/assets";
import { finale } from "@/lib/content";
import { MagneticButton } from "@/components/ui/MagneticButton";

export function Finale() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.ok, () => {
        // Wordmark tightens and grows as it scrolls into place.
        gsap.fromTo(
          "[data-fin-word]",
          { scale: 0.72, letterSpacing: "0.25em", autoAlpha: 0.2 },
          {
            scale: 1,
            letterSpacing: "-0.025em",
            autoAlpha: 1,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "center center", scrub: 0.5 },
          },
        );
        gsap.fromTo(
          "[data-fin-bg]",
          { yPercent: -12, scale: 1.15 },
          {
            yPercent: 0,
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: true },
          },
        );
        gsap.from("[data-fin-fade]", {
          y: 40,
          autoAlpha: 0,
          stagger: 0.12,
          duration: 1.2,
          scrollTrigger: { trigger: "[data-fin-word]", start: "top 60%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="buy" ref={root} aria-labelledby="buy-heading" className="relative overflow-hidden">
      <div className="relative flex h-svh min-h-160 flex-col items-center justify-center px-5 text-center">
        <div data-fin-bg className="absolute inset-0">
          <Image
            src={images.stadiumTall}
            alt=""
            fill
            sizes="100vw"
            placeholder="blur"
            className="object-cover object-[50%_60%] brightness-[0.3] saturate-[0.6]"
          />
        </div>
        <div aria-hidden className="absolute inset-0 bg-linear-to-b from-ink via-transparent to-ink" />

        <div className="relative flex flex-col items-center">
          <p data-fin-fade className="text-xs uppercase tracking-[0.3em] text-accent">
            {finale.availability}
          </p>
          <h2
            id="buy-heading"
            data-fin-word
            className="mt-4 font-display text-mega leading-[0.8] tracking-[-0.025em] will-change-transform"
          >
            STAG
          </h2>
          <p data-fin-fade className="mt-6 font-display text-[clamp(1.5rem,3.6vw,3.25rem)] text-white/85">
            {finale.line}
          </p>
          <div data-fin-fade className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
            <MagneticButton href="#">{finale.primary}</MagneticButton>
            <MagneticButton href="#" variant="outline">
              {finale.secondary}
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
}
