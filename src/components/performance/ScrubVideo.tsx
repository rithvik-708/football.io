"use client";

import { useEffect, useRef, type RefObject } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { useInView } from "@/hooks/useInView";
import type { VideoSource } from "@/lib/assets";

type Props = {
  sources: readonly VideoSource[];
  poster?: string;
  /** Element whose scroll range maps to 0 → duration. */
  trigger: RefObject<HTMLElement | null>;
  className?: string;
};

/**
 * Scroll-controlled <video>. Sources are attached only when the section is
 * within a viewport of the screen (preload="none" until then), and
 * currentTime eases toward the scroll target every frame to hide seek jitter.
 */
export function ScrubVideo({ sources, poster, trigger, className }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const near = useInView(trigger, { rootMargin: "100% 0px", once: true });

  useEffect(() => {
    const v = video.current;
    const el = trigger.current;
    if (!near || !v || !el) return;

    let target = 0;
    let current = 0;
    let raf = 0;
    let st: ScrollTrigger | undefined;

    const loop = () => {
      current += (target - current) * 0.14;
      if (Math.abs(v.currentTime - current) > 0.012) v.currentTime = current;
      raf = requestAnimationFrame(loop);
    };

    const ready = () => {
      // iOS only paints seeked frames after a play() call.
      v.play()
        .then(() => v.pause())
        .catch(() => {});
      st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          target = self.progress * (v.duration || 0);
        },
        onToggle: (self) => {
          cancelAnimationFrame(raf);
          if (self.isActive) raf = requestAnimationFrame(loop);
        },
      });
    };

    if (v.readyState >= 1) ready();
    else v.addEventListener("loadedmetadata", ready, { once: true });

    return () => {
      v.removeEventListener("loadedmetadata", ready);
      cancelAnimationFrame(raf);
      st?.kill();
    };
  }, [near, trigger]);

  return (
    <video
      ref={video}
      className={className}
      poster={poster}
      muted
      playsInline
      preload={near ? "auto" : "none"}
      disablePictureInPicture
      aria-hidden
      tabIndex={-1}
    >
      {near && sources.map((s) => <source key={s.src} src={s.src} type={s.type} />)}
    </video>
  );
}
