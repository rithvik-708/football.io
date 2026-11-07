"use client";

import { useEffect, useState, type RefObject } from "react";

type Options = {
  /** Expand the viewport box, e.g. "50% 0px" to trigger early. */
  rootMargin?: string;
  /** Stay true after the first intersection (for lazy mounting). */
  once?: boolean;
};

export function useInView<T extends Element>(
  ref: RefObject<T | null>,
  { rootMargin = "0px", once = false }: Options = {},
): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin, once]);

  return inView;
}
