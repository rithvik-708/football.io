"use client";

import { useRef, type ElementType } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";

type Props = {
  text: string;
  id?: string;
  as?: ElementType;
  className?: string;
  /** Delay (s) after the trigger fires. */
  delay?: number;
  stagger?: number;
  /** ScrollTrigger start position. */
  start?: string;
};

/**
 * Word-by-word masked reveal, triggered on scroll. Words are split at render
 * time (SSR-safe, no layout shift) and each slides up out of its own mask.
 */
export function RevealText({
  text,
  id,
  as: Tag = "p",
  className,
  delay = 0,
  stagger = 0.045,
  start = "top 85%",
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const words = text.split(" ");

  useGSAP(
    () => {
      const targets = ref.current?.querySelectorAll("[data-word]");
      if (!targets?.length) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION.ok, () => {
        gsap.from(targets, {
          yPercent: 115,
          rotate: 4,
          duration: 1.2,
          stagger,
          delay,
          scrollTrigger: { trigger: ref.current, start, once: true },
        });
      });
      mm.add(MOTION.reduce, () => {
        gsap.from(targets, {
          autoAlpha: 0,
          duration: 0.4,
          scrollTrigger: { trigger: ref.current, start, once: true },
        });
      });
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} id={id} className={className}>
      <span className="sr-only">{text}</span>
      {words.map((word, i) => (
        <span key={i} aria-hidden className="reveal-line">
          <span data-word className="inline-block origin-bottom-left will-change-transform">
            {word}
            {i < words.length - 1 ? " " : ""}
          </span>
        </span>
      ))}
    </Tag>
  );
}
