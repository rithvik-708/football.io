"use client";

import { useEffect, type RefObject } from "react";

/**
 * SMIL animations inside a diagram start paused and only run while `play`
 * is true (hover, focus, or in view on touch). Reduced motion keeps them
 * paused at their resting frame, which is drawn to read on its own.
 */
export function useSvgPlayback(ref: RefObject<SVGSVGElement | null>, play: boolean) {
  useEffect(() => {
    const svg = ref.current;
    if (!svg || typeof svg.pauseAnimations !== "function") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (play && !reduced) svg.unpauseAnimations();
    else svg.pauseAnimations();
  }, [ref, play]);

  // Pause right after mount so nothing runs before the first interaction.
  useEffect(() => {
    const svg = ref.current;
    if (svg && typeof svg.pauseAnimations === "function") {
      svg.pauseAnimations();
      svg.setCurrentTime(0);
    }
  }, [ref]);
}
