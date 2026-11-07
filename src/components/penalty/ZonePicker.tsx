"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { ZONES, zoneLabel, type Zone } from "@/lib/penalty";

type Props = {
  enabled: boolean;
  onShoot: (zone: Zone, el: HTMLElement) => void;
};

/**
 * 3×2 grid of target buttons over the goal mouth. Roving tabindex: Tab enters
 * the grid once, arrow keys move between zones, Enter/Space shoots.
 */
export function ZonePicker({ enabled, onShoot }: Props) {
  const [focusIdx, setFocusIdx] = useState(1);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const moves: Record<string, number> = {
      ArrowLeft: col > 0 ? i - 1 : i,
      ArrowRight: col < 2 ? i + 1 : i,
      ArrowUp: row > 0 ? i - 3 : i,
      ArrowDown: row < 1 ? i + 3 : i,
    };
    const next = moves[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setFocusIdx(next);
    refs.current[next]?.focus();
  };

  return (
    <div role="group" aria-label="Choose where to shoot" className="absolute inset-x-[1.5%] bottom-0 top-[3%] grid grid-cols-3 grid-rows-2">
      {ZONES.map((zone, i) => (
        <button
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          tabIndex={i === focusIdx ? 0 : -1}
          aria-disabled={!enabled}
          aria-label={`Shoot ${zoneLabel(zone)}`}
          onFocus={() => setFocusIdx(i)}
          onKeyDown={(e) => onKeyDown(e, i)}
          onClick={(e) => enabled && onShoot(zone, e.currentTarget)}
          className={`group relative outline-none ${enabled ? "cursor-crosshair" : "cursor-default"}`}
        >
          <span
            aria-hidden
            className={`absolute left-1/2 top-1/2 flex size-[clamp(2rem,4.5vw,3.5rem)] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-accent opacity-0 transition-all duration-300 ease-expo ${
              enabled ? "scale-75 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100" : ""
            }`}
          >
            <span className="absolute h-px w-[140%] bg-accent/70" />
            <span className="absolute h-[140%] w-px bg-accent/70" />
            <span className="size-1.5 rounded-full bg-accent" />
          </span>
        </button>
      ))}
    </div>
  );
}
