"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import { penalty } from "@/lib/content";
import { takeShot, verdict, zoneLabel, type ShotResult, type Zone } from "@/lib/penalty";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { RevealText } from "@/components/ui/RevealText";
import { Goal } from "@/components/penalty/Goal";
import { Keeper } from "@/components/penalty/Keeper";
import { BallSprite } from "@/components/penalty/BallSprite";
import { ZonePicker } from "@/components/penalty/ZonePicker";
import { Scoreboard } from "@/components/penalty/Scoreboard";

type Phase = "aim" | "shooting" | "over";

const center = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

/** Idle side-to-side shuffle while the shooter aims. */
const sway = (el: Element) =>
  gsap.fromTo(el, { xPercent: -10 }, { xPercent: 10, duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: -1 });

export function PenaltyGame() {
  const root = useRef<HTMLElement>(null);
  const goalRef = useRef<HTMLDivElement>(null);
  const netRef = useRef<SVGGElement>(null);
  const keeperRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const bannerRef = useRef<HTMLParagraphElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  const [phase, setPhase] = useState<Phase>("aim");
  const [results, setResults] = useState<ShotResult[]>([]);
  const [banner, setBanner] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const { contextSafe } = useGSAP(
    () => {
      // Idle keeper sway while the player aims.
      const mm = gsap.matchMedia();
      mm.add(MOTION.ok, () => {
        if (keeperRef.current) sway(keeperRef.current);
      });
    },
    { scope: root },
  );

  // Banner pop whenever a new message appears.
  useEffect(() => {
    if (!banner || !bannerRef.current) return;
    const reduced = window.matchMedia(MOTION.reduce).matches;
    gsap.fromTo(
      bannerRef.current,
      { scale: reduced ? 1 : 1.5, autoAlpha: 0 },
      { scale: 1, autoAlpha: 1, duration: reduced ? 0.2 : 0.7, ease: "expo.out" },
    );
  }, [banner]);

  const shoot = (zone: Zone, zoneEl: HTMLElement) => contextSafe(() => {
    const ball = ballRef.current;
    const keeper = keeperRef.current;
    const goal = goalRef.current;
    const shadow = shadowRef.current;
    if (phase !== "aim" || !ball || !keeper || !goal || !shadow) return;

    const reduced = window.matchMedia(MOTION.reduce).matches;
    const D = reduced ? 0.01 : 0.78;
    const result = takeShot(zone);
    const { dive } = result;
    const isGoal = result.outcome === "goal";
    const shotNo = results.length + 1;
    const goalsAfter = results.filter((r) => r.outcome === "goal").length + (isGoal ? 1 : 0);
    setPhase("shooting");

    // Geometry in px, relative to the ball's resting position.
    const from = center(ball.getBoundingClientRect());
    const to = center(zoneEl.getBoundingClientRect());
    const gRect = goal.getBoundingClientRect();
    const dx = to.x - from.x + (zone.col - 1) * gRect.width * 0.06;
    const dy = to.y - from.y + (zone.row === 0 ? -gRect.height * 0.08 : gRect.height * 0.12);
    const curl = (zone.col === 1 ? 0.5 : zone.col === 0 ? 1 : -1) * gRect.width * 0.08;
    const cx = dx * 0.4 + curl;
    const cy = dy * 0.75;
    const stop = isGoal ? 1 : 0.88;

    // Keeper dive target.
    const side = dive.col - 1;
    const keeperTo =
      dive.col === 1
        ? dive.row === 0
          ? { y: -gRect.height * 0.22, rotation: 0, scaleX: 1, scaleY: 1 }
          : { y: 0, rotation: 0, scaleX: 1.2, scaleY: 0.8 }
        : {
            x: side * gRect.width * 0.3,
            y: dive.row === 0 ? -gRect.height * 0.2 : gRect.height * 0.02,
            rotation: side * (dive.row === 0 ? 58 : 84),
            scaleX: 1,
            scaleY: 1,
          };

    const path = { t: 0 };
    gsap.killTweensOf(keeper);
    tl.current?.kill();
    tl.current = gsap
      .timeline({
        onComplete: () => {
          if (shotNo >= penalty.shots) {
            setPhase("over");
            setBanner(`${goalsAfter}/${penalty.shots}`);
          } else {
            setPhase("aim");
            setBanner(null);
            if (!reduced) sway(keeper);
          }
        },
      })
      .to(path, {
        t: stop,
        duration: D * stop,
        ease: "power2.out",
        onUpdate: () => {
          const t = path.t;
          const u = 1 - t;
          gsap.set(ball, {
            x: 2 * u * t * cx + t * t * dx,
            y: 2 * u * t * cy + t * t * dy,
            scale: 1 - 0.52 * t,
            rotation: 900 * t,
          });
        },
      })
      .to(shadow, { x: dx * 0.85, scale: 0.35, autoAlpha: 0, duration: D, ease: "power2.out" }, 0)
      .to(keeper, { xPercent: 0, x: 0, ...keeperTo, duration: D * 0.85, ease: "power3.out" }, D * 0.12)
      .call(() => {
        setResults((prev) => [...prev, result]);
        setBanner(isGoal ? "Goal" : "Saved");
        setAnnouncement(
          `Shot ${shotNo}: you aimed ${zoneLabel(zone)}, the keeper dived ${zoneLabel(dive)}. ${isGoal ? "Goal!" : "Saved."}`,
        );
      });

    if (isGoal) {
      tl.current
        .fromTo(
          netRef.current,
          { scale: 1 },
          { scale: 1.045, duration: reduced ? 0.01 : 0.12, yoyo: true, repeat: 1, ease: "power2.out" },
        )
        .to(ball, { y: `+=${gRect.height * 0.25}`, duration: reduced ? 0.01 : 0.5, ease: "bounce.out" }, "<");
    } else {
      // Parry: ball deflects wide and back toward the pitch.
      tl.current.to(ball, {
        x: `+=${(side === 0 ? (zone.col === 0 ? -1 : 1) : -side) * gRect.width * 0.35}`,
        y: `+=${gRect.height * 0.9}`,
        rotation: "-=360",
        scale: 0.7,
        duration: reduced ? 0.01 : 0.7,
        ease: "power2.out",
      });
    }

    // Hold the result, then reset for the next kick.
    tl.current
      .to({}, { duration: reduced ? 0.8 : 1.1 })
      .to([ball, shadow], { autoAlpha: 0, duration: reduced ? 0.01 : 0.25 })
      .set(ball, { x: 0, y: 0, scale: 1, rotation: 0 })
      .set(shadow, { x: 0, scale: 1 })
      .to(keeper, { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, duration: reduced ? 0.01 : 0.5, ease: "power3.inOut" })
      .to([ball, shadow], { autoAlpha: 1, duration: reduced ? 0.01 : 0.35 }, "<");
  })();

  const reset = () => contextSafe(() => {
    setResults([]);
    setBanner(null);
    setPhase("aim");
    setAnnouncement("New shoot-out. Five shots.");
    if (keeperRef.current && !window.matchMedia(MOTION.reduce).matches) sway(keeperRef.current);
  })();

  const goals = results.filter((r) => r.outcome === "goal").length;

  return (
    <section id="play" ref={root} aria-labelledby="play-heading" className="relative py-28 md:py-40">
      <div className="grid gap-8 px-5 md:grid-cols-12 md:px-10">
        <div className="md:col-span-7">
          <SectionLabel index="04">{penalty.label}</SectionLabel>
          <RevealText as="h2" id="play-heading" text={penalty.heading} className="mt-8 font-display text-display leading-[0.88]" />
        </div>
        <p className="max-w-sm self-end text-base leading-relaxed text-muted md:col-span-4 md:col-start-9 md:text-lg">
          {penalty.body}
        </p>
      </div>

      <div className="mx-auto mt-14 max-w-6xl px-5 md:mt-20 md:px-10">
        <Scoreboard results={results} total={penalty.shots} />

        {/* Stage */}
        <div className="relative mt-6 flex aspect-4/3 select-none flex-col items-center overflow-hidden pt-[7%] sm:aspect-video md:aspect-[2.3/1] md:pt-[4%]">
          <div ref={goalRef} className="relative z-10 aspect-3/1 w-[90%] md:w-[70%]">
            <Goal netRef={netRef} />
            <Keeper ref={keeperRef} />
            <ZonePicker enabled={phase === "aim"} onShoot={shoot} />
          </div>

          {/* Pitch */}
          <div className="relative w-full flex-1">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
              <g fill="none" stroke="white" strokeOpacity="0.18" vectorEffect="non-scaling-stroke">
                <path d="M0 0H100" vectorEffect="non-scaling-stroke" />
                <path d="M24 0L16 38H84L76 0" vectorEffect="non-scaling-stroke" />
                <path d="M8 0L-6 100M92 0L106 100" vectorEffect="non-scaling-stroke" />
              </g>
            </svg>
            <div
              ref={shadowRef}
              aria-hidden
              className="absolute left-1/2 top-[72%] h-[6%] w-[clamp(2rem,6%,4rem)] -translate-x-1/2 rounded-[50%] bg-black/70 blur-[3px]"
            />
            <div
              ref={ballRef}
              className="absolute left-1/2 top-[62%] z-20 aspect-square w-[clamp(1.75rem,5.5%,3.5rem)] -translate-x-1/2 -translate-y-1/2"
            >
              <BallSprite />
            </div>
          </div>

          {/* Result banner */}
          <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
            {banner && (
              <p
                ref={bannerRef}
                aria-hidden
                className={`font-display text-[clamp(4rem,16vw,13rem)] leading-none ${
                  banner === "Saved" ? "text-outline text-white" : "text-accent"
                }`}
              >
                {banner}
              </p>
            )}
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>

        <div className="mt-6 flex min-h-14 flex-wrap items-center justify-between gap-4">
          {phase === "over" ? (
            <>
              <p className="text-lg text-fg">{verdict(goals, penalty.shots)}</p>
              <button
                type="button"
                onClick={reset}
                className="inline-flex min-h-12 items-center rounded-full bg-accent px-7 text-xs font-semibold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-white"
              >
                Play again
              </button>
            </>
          ) : (
            <p className="text-xs uppercase tracking-[0.25em] text-muted">
              <span className="[@media(hover:none)]:hidden">Hover to aim · click to shoot · arrow keys work too</span>
              <span className="hidden [@media(hover:none)]:inline">Tap a corner to shoot</span>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
