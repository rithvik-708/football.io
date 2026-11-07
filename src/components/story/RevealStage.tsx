"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { images } from "@/lib/assets";
import { story } from "@/lib/content";

/**
 * Full-bleed image stage with a cursor-controlled circular reveal.
 * The top layer is clipped by a CSS radial-gradient mask whose centre and
 * radius live in CSS custom properties, updated from a GSAP ticker with
 * easing. Touch: tap / drag to move the lens. Idle: the lens drifts on its own.
 */
export function RevealStage() {
  const stage = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const ring = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const el = stage.current;
      const layer = top.current;
      const lens = ring.current;
      if (!el || !layer || !lens) return;

      const reduced = window.matchMedia(MOTION.reduce).matches;
      let w = el.clientWidth;
      let h = el.clientHeight;
      const size = () => Math.min(w, h);
      const pos = { x: w / 2, y: h / 2 };
      const target = { x: w / 2, y: h / 2 };
      const lensR = { r: size() * 0.16 };
      let lastInput = -Infinity;
      let hovering = false;

      const radiusTo = (factor: number, duration = 0.9) =>
        gsap.to(lensR, { r: size() * factor, duration, ease: "expo.out", overwrite: true });

      const toLocal = (e: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        target.x = e.clientX - rect.left;
        target.y = e.clientY - rect.top;
        lastInput = performance.now();
      };
      const onMove = (e: PointerEvent) => {
        toLocal(e);
        if (!hovering) {
          hovering = true;
          radiusTo(0.24);
        }
      };
      const onLeave = () => {
        hovering = false;
        radiusTo(0.16);
      };
      const onDown = (e: PointerEvent) => {
        toLocal(e);
        hovering = true;
        radiusTo(0.38, 0.7);
      };
      const onUp = (e: PointerEvent) => {
        radiusTo(e.pointerType === "touch" ? 0.26 : 0.24);
      };
      const onResize = () => {
        w = el.clientWidth;
        h = el.clientHeight;
      };

      const tick = (time: number) => {
        // Autopilot after 2.5s without input — keeps the effect discoverable on touch.
        if (!reduced && performance.now() - lastInput > 2500) {
          target.x = w * (0.5 + Math.sin(time * 0.45) * 0.28);
          target.y = h * (0.5 + Math.sin(time * 0.7 + 1) * 0.22);
        }
        const k = reduced ? 1 : 1 - Math.pow(0.86, gsap.ticker.deltaRatio());
        pos.x += (target.x - pos.x) * k;
        pos.y += (target.y - pos.y) * k;
        layer.style.setProperty("--x", `${pos.x}px`);
        layer.style.setProperty("--y", `${pos.y}px`);
        layer.style.setProperty("--r", `${lensR.r}px`);
        lens.style.transform = `translate(${pos.x - 50}px, ${pos.y - 50}px) scale(${lensR.r / 50})`;
      };

      // Only animate while the stage is on screen.
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => (self.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)),
      });

      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
      el.addEventListener("pointerdown", onDown);
      el.addEventListener("pointerup", onUp);
      window.addEventListener("resize", onResize);

      // Gentle scroll parallax on both image layers.
      if (!reduced) {
        gsap.fromTo(
          "[data-stage-img]",
          { scale: 1.18, yPercent: -4 },
          {
            scale: 1,
            yPercent: 4,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      }

      return () => {
        st.kill();
        gsap.ticker.remove(tick);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
        el.removeEventListener("pointerdown", onDown);
        el.removeEventListener("pointerup", onUp);
        window.removeEventListener("resize", onResize);
      };
    },
    { scope: stage },
  );

  const mask = "radial-gradient(circle var(--r) at var(--x) var(--y), #000 96%, transparent 100%)";

  return (
    <div
      ref={stage}
      className="relative h-[75svh] cursor-crosshair select-none overflow-hidden md:h-[105svh]"
      style={{ touchAction: "pan-y" }}
    >
      {/* Base layer */}
      <div data-stage-img className="absolute inset-0">
        <Image
          src={images.football}
          alt="Three match balls resting on turf beside lime training bibs"
          fill
          sizes="100vw"
          placeholder="blur"
          className="object-cover brightness-[0.62] saturate-[0.85]"
        />
      </div>

      {/* Revealed layer */}
      <div
        ref={top}
        className="absolute inset-0"
        style={
          {
            "--x": "50%",
            "--y": "50%",
            "--r": "0px",
            maskImage: mask,
            WebkitMaskImage: mask,
          } as React.CSSProperties
        }
      >
        <div data-stage-img className="absolute inset-0">
          <Image
            src={images.player}
            alt="A player carrying the ball forward at speed"
            fill
            sizes="100vw"
            placeholder="blur"
            className="object-cover object-[50%_70%] contrast-[1.15] grayscale"
          />
        </div>
      </div>

      {/* Lens outline */}
      <svg
        ref={ring}
        aria-hidden
        viewBox="0 0 100 100"
        className="pointer-events-none absolute left-0 top-0 size-[100px] origin-center overflow-visible"
      >
        <circle cx="50" cy="50" r="49.5" fill="none" stroke="#c7ff00" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-5 pb-6 text-[0.7rem] uppercase tracking-[0.28em] text-white/70 md:px-10 md:pb-10">
        <span>
          <span className="[@media(hover:none)]:hidden">{story.hint}</span>
          <span className="hidden [@media(hover:none)]:inline">{story.hintTouch}</span>
        </span>
        <span className="text-muted">Fig. 01 — First touch</span>
      </div>
    </div>
  );
}
