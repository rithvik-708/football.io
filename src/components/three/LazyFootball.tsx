"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { useInView } from "@/hooks/useInView";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import type { FootballCanvasProps } from "./FootballCanvas";

const FootballCanvas = dynamic(() => import("./FootballCanvas"), { ssr: false });

type Props = Omit<FootballCanvasProps, "active"> & { className?: string };

/**
 * Mounts the WebGL ball (and downloads three.js) only when its slot nears the
 * viewport, and pauses the render loop whenever it is off-screen.
 */
export function LazyFootball({ className, ...rest }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const mounted = useInView(ref, { rootMargin: "300px 0px", once: true });
  const visible = useInView(ref, { rootMargin: "50px 0px" });

  return (
    <div ref={ref} className={className}>
      {mounted && (
        <ErrorBoundary>
          <FootballCanvas active={visible} {...rest} />
        </ErrorBoundary>
      )}
    </div>
  );
}
