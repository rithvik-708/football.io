"use client";

import { useEffect, useRef, useState } from "react";

const GLYPHS = "!<>-_\/[]{}—=+*^?#01";

type Props = { text: string; className?: string; as?: "span" | "p"; trigger?: "view" | "hover" };

/**
 * Decodes text from random glyphs once it scrolls into view (or on hover).
 * Screen readers always get the final text via aria-label; the animated
 * glyphs are aria-hidden. Reduced motion skips straight to the final text.
 */
export function ScrambleText({ text, className, as: Tag = "span", trigger = "view" }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [out, setOut] = useState(text);
  const frame = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const run = () => {
      cancelAnimationFrame(frame.current);
      const start = performance.now();
      const dur = 650 + text.length * 18;
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / dur);
        const reveal = Math.floor(p * text.length);
        let s = "";
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          s += i < reveal || ch === " " ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        setOut(s);
        if (p < 1) frame.current = requestAnimationFrame(tick);
      };
      frame.current = requestAnimationFrame(tick);
    };

    if (trigger === "hover") {
      el.addEventListener("pointerenter", run);
      return () => {
        el.removeEventListener("pointerenter", run);
        cancelAnimationFrame(frame.current);
      };
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          run();
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [text, trigger]);

  return (
    <Tag ref={ref as never} className={className} aria-label={text}>
      <span aria-hidden>{out}</span>
    </Tag>
  );
}
