"use client";

import { useRef } from "react";
import { achievements } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { trackGlow } from "@/components/ui/glow";
import styles from "./Achievements.module.css";

export function Achievements() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-win]").forEach((card, i) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: "top 82%" }, delay: i * 0.08 });
          tl.fromTo(
            card.querySelector("[data-rank]"),
            { clipPath: "inset(0 100% 0 0)" },
            { clipPath: "inset(0 0% 0 0)", duration: 1.1, ease: "expo.inOut" },
          ).from(card.querySelectorAll("[data-fade]"), { autoAlpha: 0, y: 14, stagger: 0.08, duration: 0.7, ease: "power3.out" }, "<0.4");
          // Count up only the verified numbers; markup already holds the final value.
          card.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
            const target = Number(el.dataset.count);
            const suffix = el.dataset.suffix ?? "";
            const o = { v: 0 };
            tl.to(o, { v: target, duration: 1.4, ease: "power2.out", onUpdate: () => (el.textContent = `${Math.round(o.v)}${suffix}`) }, "<");
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="achievements" ref={root} className="section" aria-labelledby="achievements-title" style={{ borderTop: "1px solid var(--line)" }}>
      <div className="wrap">
        <div className="section-head">
          <SectionLabel index="04" label="achievements" />
          <div>
            <h2 id="achievements-title" className="section-title">
              Shipped under pressure, ranked against the field.
            </h2>
          </div>
        </div>

        <div className={styles.grid}>
          {achievements.map((a) => (
            <article key={a.id} className={`${styles.card} glow`} data-win onPointerMove={trackGlow} aria-labelledby={`win-${a.id}`}>
              <p className={`${styles.rank} ${/^[A-Za-z]+$/.test(a.rank) ? styles.rankWord : ""}`} data-rank aria-hidden>
                {a.rank}
                {a.rankSup && <sup>{a.rankSup}</sup>}
              </p>
              <div data-fade>
                <h3 id={`win-${a.id}`} className={styles.title}>
                  <span className="sr-only">
                    {a.rank}
                    {a.rankSup ?? ""}
                    {", "}
                  </span>
                  {a.title}
                </h3>
                <p className={styles.meta}>{a.meta}</p>
              </div>
              <p className={styles.desc} data-fade>
                {a.description}
              </p>
              <dl className={styles.stats} data-fade>
                {a.stats.map((s) => (
                  <div key={s.label}>
                    <dt>{s.label}</dt>
                    <dd>
                      {s.count !== undefined ? (
                        <span data-count={s.count} data-suffix={s.suffix ?? ""}>
                          {s.value}
                        </span>
                      ) : (
                        s.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
