"use client";

import { useRef } from "react";
import { about, education, profile } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { SectionLabel } from "@/components/ui/SectionLabel";
import styles from "./About.module.css";

export function About() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Statement reveals word by word as it crosses the viewport.
        gsap.fromTo(
          "[data-word]",
          { opacity: 0.14 },
          {
            opacity: 1,
            stagger: 0.04,
            ease: "none",
            scrollTrigger: { trigger: "[data-statement]", start: "top 80%", end: "bottom 45%", scrub: true },
          },
        );
        gsap.from("[data-about-p]", {
          y: 24,
          autoAlpha: 0,
          stagger: 0.12,
          duration: 0.9,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-about-body]", start: "top 80%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const words = profile.statement.split(" ");

  return (
    <section id="about" ref={root} className={`section ${styles.about}`} aria-labelledby="about-title">
      <div className="wrap">
        <SectionLabel index="01" label="about" />
        <h2 id="about-title" className="sr-only">
          About
        </h2>
        <blockquote className={styles.statement} data-statement>
          <p>
            {words.map((w, i) => (
              <span key={i} data-word className={/understand|optimize|build/.test(w) ? styles.hl : undefined}>
                {w}{" "}
              </span>
            ))}
          </p>
        </blockquote>

        <div className={styles.body} data-about-body>
          {about.map((p, i) => (
            <p key={i} data-about-p className={i === 0 ? styles.lead : undefined}>
              {p}
            </p>
          ))}
          <dl className={styles.facts}>
            <div>
              <dt>Institution</dt>
              <dd>{education.institution}</dd>
            </div>
            <div>
              <dt>Degree</dt>
              <dd>{education.degree}</dd>
            </div>
            <div>
              <dt>Specialisation</dt>
              <dd>{education.specialization}</dd>
            </div>
            <div>
              <dt>Graduating</dt>
              <dd>{education.graduation}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
