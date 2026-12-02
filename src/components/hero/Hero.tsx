"use client";

import { useRef } from "react";
import { education, profile } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { NetworkCanvas } from "./NetworkCanvas";
import { Terminal } from "./Terminal";
import styles from "./Hero.module.css";

const GitHubIcon = () => (
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden>
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38v-1.34c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.83 1.23.83.71 1.22 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
  </svg>
);
const LinkedInIcon = () => (
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden>
    <path d="M0 1.15C0 .52.53 0 1.18 0h13.64C15.47 0 16 .52 16 1.15v13.7c0 .63-.53 1.15-1.18 1.15H1.18C.53 16 0 15.48 0 14.85V1.15zm4.94 12.24V6.17H2.54v7.22h2.4zM3.74 5.18c.84 0 1.36-.55 1.36-1.25-.02-.71-.52-1.25-1.34-1.25-.82 0-1.36.54-1.36 1.25 0 .7.52 1.25 1.33 1.25h.01zm4.91 8.21V9.36c0-.22.02-.43.08-.59.17-.43.57-.88 1.23-.88.87 0 1.21.66 1.21 1.63v3.87h2.4V9.25c0-2.22-1.18-3.25-2.76-3.25-1.27 0-1.84.7-2.16 1.19v.03h-.02l.02-.03V6.17h-2.4c.03.68 0 7.22 0 7.22h2.4z" />
  </svg>
);

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Entrance: a short, ordered "system init" reveal.
        gsap.from("[data-hero-in]", { y: 28, autoAlpha: 0, duration: 1, stagger: 0.08, ease: "expo.out", delay: 0.1 });
        gsap.from("[data-hero-term-in]", { y: 40, autoAlpha: 0, rotateX: 8, duration: 1.2, ease: "expo.out", delay: 0.35 });

        // Scroll: copy drifts up and fades; terminal tilts back and recedes.
        const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 };
        gsap.to("[data-hero-copy]", { yPercent: -18, autoAlpha: 0.15, ease: "none", scrollTrigger: st });
        gsap.to("[data-hero-term]", { y: -60, rotateX: 10, scale: 0.94, autoAlpha: 0.4, ease: "none", scrollTrigger: st });
        gsap.to("[data-hero-hint]", { autoAlpha: 0, ease: "none", scrollTrigger: { ...st, end: "15% top" } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="hero" ref={root} className={styles.hero} aria-labelledby="hero-name">
      <div className={styles.gridFallback} aria-hidden />
      <NetworkCanvas />
      <div className={styles.vignette} aria-hidden />

      <div className={`wrap ${styles.inner}`}>
        <div className={styles.copy} data-hero-copy>
          <p className={styles.meta} data-hero-in>
            <span className={styles.statusDot} aria-hidden />
            <span>{education.short} · India</span>
            <span className={styles.sep} aria-hidden>
              /
            </span>
            <span>B.Tech {education.specialization} · {education.graduation}</span>
          </p>
          <h1 id="hero-name" className={styles.name} data-hero-in>
            Manne
            <br />
            Rithvik
          </h1>
          <p className={styles.role} data-hero-in>
            <span aria-hidden>&gt; </span>
            {profile.role}
          </p>
          <p className={styles.tagline} data-hero-in>
            {profile.tagline}
          </p>
          <p className={styles.intro} data-hero-in>
            {profile.intro}
          </p>
          <div className={styles.actions} data-hero-in>
            <MagneticButton href="#projects">
              View projects
              <svg viewBox="0 0 16 16" fill="none" aria-hidden>
                <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </MagneticButton>
            {/* EDIT: add public/resume.pdf so this download works */}
            <MagneticButton href={profile.resume} variant="outline" download="Manne-Rithvik-Resume.pdf">
              Download resume
              <svg viewBox="0 0 16 16" fill="none" aria-hidden>
                <path d="M8 2v8m0 0L5 7m3 3 3-3M3 13h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </MagneticButton>
            <span className={styles.socials}>
              <a className={styles.icon} href={profile.github.url} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile rithvik-2006 (opens in new tab)">
                <GitHubIcon />
              </a>
              <a className={styles.icon} href={profile.linkedin.url} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile manne-rithvik (opens in new tab)">
                <LinkedInIcon />
              </a>
            </span>
          </div>
        </div>

        {/* Entrance and scroll tweens live on separate elements: if both animated the
            same node, the scrubbed tween would record the entrance's hidden start
            state and leave the terminal invisible after scrolling back up. */}
        <div className={styles.termWrap}>
          <div className={styles.termScroll} data-hero-term>
            <div data-hero-term-in>
              <Terminal />
            </div>
          </div>
        </div>
      </div>

      <p className={styles.hint} data-hero-hint aria-hidden>
        <span>scroll</span>
        <span className={styles.hintLine} />
      </p>
    </section>
  );
}
