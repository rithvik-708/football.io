"use client";

import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import { story } from "@/lib/content";
import { RevealText } from "@/components/ui/RevealText";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { RevealStage } from "@/components/story/RevealStage";

export function ProductStory() {
  const pillars = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.ok, () => {
        gsap.from("[data-pillar]", {
          y: 60,
          autoAlpha: 0,
          stagger: 0.12,
          duration: 1.3,
          scrollTrigger: { trigger: pillars.current, start: "top 85%", once: true },
        });
        gsap.from("[data-pillar-rule]", {
          scaleX: 0,
          transformOrigin: "left center",
          stagger: 0.12,
          duration: 1.6,
          scrollTrigger: { trigger: pillars.current, start: "top 85%", once: true },
        });
      });
    },
    { scope: pillars },
  );

  return (
    <section id="story" aria-labelledby="story-heading" className="relative py-28 md:py-40">
      <div className="grid gap-y-10 px-5 md:grid-cols-12 md:gap-x-8 md:px-10">
        <SectionLabel index="01" className="md:col-span-12">
          {story.label}
        </SectionLabel>
        <RevealText
          as="h2"
          id="story-heading"
          text={story.heading}
          className="font-display text-display leading-[0.88] md:col-span-8"
        />
        <RevealText
          text={story.intro}
          delay={0.2}
          stagger={0.012}
          className="max-w-md self-end text-base leading-relaxed text-muted md:col-span-4 md:col-start-9 md:text-lg"
        />
      </div>

      <div className="mt-16 md:mt-24">
        <RevealStage />
      </div>

      <ul ref={pillars} className="mt-16 grid gap-12 px-5 md:mt-24 md:grid-cols-3 md:gap-8 md:px-10">
        {story.pillars.map((p, i) => (
          <li key={p.title} data-pillar className="relative pt-7">
            <span data-pillar-rule aria-hidden className="absolute inset-x-0 top-0 h-px bg-line" />
            <span className="text-xs tabular-nums tracking-[0.25em] text-accent">0{i + 1}</span>
            <h3 className="mt-4 font-display text-5xl md:text-6xl">{p.title}</h3>
            <p className="mt-4 max-w-sm leading-relaxed text-muted">{p.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
