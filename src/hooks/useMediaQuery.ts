"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * SSR-safe media query subscription. Returns `serverValue` during SSR and
 * hydration, then the live value.
 */
export function useMediaQuery(query: string, serverValue = false): boolean {
  const subscribe = useCallback(
    (cb: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", cb);
      return () => mql.removeEventListener("change", cb);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

export const useReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");

/** True on devices whose primary input can't hover (phones, tablets). */
export const useIsTouch = () => useMediaQuery("(hover: none)");
