"use client";

import { useState } from "react";
import { profile } from "@/lib/content";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { SectionLabel } from "@/components/ui/SectionLabel";
import styles from "./Contact.module.css";

export function Contact() {
  const [copied, setCopied] = useState<"idle" | "ok" | "fail">("idle");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
    window.setTimeout(() => setCopied("idle"), 2000);
  };

  return (
    <section id="contact" className={`section ${styles.contact}`} aria-labelledby="contact-title">
      <div className={styles.glowField} aria-hidden />
      <div className="wrap">
        <SectionLabel index="07" label="contact" />
        <h2 id="contact-title" className={styles.title}>
          Have an interesting <span className={styles.hl}>AI problem</span> to solve?
        </h2>
        <p className={styles.copy}>
          I&apos;m always interested in discussing machine learning systems, AI infrastructure, research collaborations, and
          ambitious engineering projects.
        </p>
        <div className={styles.actions}>
          <MagneticButton href={`mailto:${profile.email}`}>Email me</MagneticButton>
          <button type="button" className={styles.copyBtn} onClick={copy}>
            <span className={styles.mono}>{profile.email}</span>
            <span className={styles.copyState} aria-live="polite">
              {copied === "ok" ? "copied ✓" : copied === "fail" ? "select to copy" : "copy"}
            </span>
          </button>
        </div>

        <dl className={styles.grid}>
          <div className={styles.cell}>
            <dt>Email</dt>
            <dd>
              <a className="text-link" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
            </dd>
          </div>
          <div className={styles.cell}>
            <dt>GitHub</dt>
            <dd>
              <a className="text-link" href={profile.github.url} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile rithvik-2006 (opens in new tab)">
                github.com/{profile.github.user}
              </a>
            </dd>
          </div>
          <div className={styles.cell}>
            <dt>LinkedIn</dt>
            <dd>
              <a className="text-link" href={profile.linkedin.url} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile manne-rithvik (opens in new tab)">
                in/{profile.linkedin.user}
              </a>
            </dd>
          </div>
          <div className={styles.cell}>
            <dt>Affiliation</dt>
            <dd>{profile.location}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
