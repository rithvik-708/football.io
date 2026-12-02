"use client";

import { useRef } from "react";
import { experience } from "@/lib/content";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { SectionLabel } from "@/components/ui/SectionLabel";
import styles from "./Experience.module.css";

export function Experience() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // The glowing rail draws itself with scroll.
        gsap.fromTo(
          "[data-rail-fill]",
          { scaleY: 0 },
          { scaleY: 1, ease: "none", scrollTrigger: { trigger: "[data-timeline]", start: "top 65%", end: "bottom 55%", scrub: 0.4 } },
        );
        gsap.utils.toArray<HTMLElement>("[data-job]").forEach((job) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: job, start: "top 62%" } });
          tl.from(job.querySelector("[data-date]"), { autoAlpha: 0, x: -16, duration: 0.6, ease: "power3.out" })
            .from(job.querySelector("[data-head]"), { autoAlpha: 0, y: 20, duration: 0.7, ease: "expo.out" }, "<0.1")
            .from(job.querySelectorAll("[data-point]"), { autoAlpha: 0, y: 14, stagger: 0.09, duration: 0.6, ease: "power3.out" }, "<0.15")
            .from(job.querySelectorAll("[data-tag]"), { autoAlpha: 0, scale: 0.9, stagger: 0.03, duration: 0.4 }, "<0.2");
        });
      });
      // Node activation is state, not decoration: it runs with or without motion.
      gsap.utils.toArray<HTMLElement>("[data-job]").forEach((job) => {
        ScrollTrigger.create({
          trigger: job,
          start: "top 62%",
          onEnter: () => job.classList.add(styles.active),
          onLeaveBack: () => job.classList.remove(styles.active),
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="experience" ref={root} className="section" aria-labelledby="experience-title" style={{ borderTop: "1px solid var(--line)" }}>
      <div className="wrap">
        <div className="section-head">
          <SectionLabel index="02" label="experience" />
          <div>
            <h2 id="experience-title" className="section-title">
              Production ML, from telemetry to GPUs.
            </h2>
          </div>
        </div>

        <div className={styles.timeline} data-timeline>
          <span className={styles.rail} aria-hidden>
            <span className={styles.railFill} data-rail-fill />
          </span>
          <ol className={styles.list}>
          {experience.map((e) => (
            <li key={e.id} className={styles.job} data-job>
              <span className={styles.node} aria-hidden />
              <div className={styles.when} data-date>
                <span className={styles.dates}>
                  <time dateTime={e.startISO}>{e.start}</time> – <time dateTime={e.endISO}>{e.end}</time>
                </span>
                <span>{e.location}</span>
              </div>
              <div className={styles.body}>
                <div data-head>
                  <p className={styles.org}>{e.org}</p>
                  <h3 className={styles.role}>{e.role}</h3>
                  <p className={styles.summary}>{e.summary}</p>
                </div>
                <ul className={styles.points}>
                  {e.points.map((p) => (
                    <li key={p} data-point>
                      {p}
                    </li>
                  ))}
                </ul>
                <ul className="tag-list" aria-label="Focus areas">
                  {e.focus.map((f, i) => (
                    <li key={f} data-tag className={`tag ${i === 0 ? "tag-accent" : ""}`}>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
