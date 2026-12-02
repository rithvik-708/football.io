"use client";

import { useEffect, useId, useRef, useState, type ComponentType } from "react";
import { profile, projects, type Project } from "@/lib/content";
import { findRepo } from "@/lib/github";
import { gsap, useGSAP } from "@/lib/gsap";
import { useGithubRepos } from "@/hooks/useGithubRepos";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { trackGlow } from "@/components/ui/glow";
import { TurboViz } from "@/components/viz/TurboViz";
import { DevSenseViz } from "@/components/viz/DevSenseViz";
import { StudyGraphViz } from "@/components/viz/StudyGraphViz";
import styles from "./Projects.module.css";

const VIZ: Partial<Record<Project["id"], ComponentType<{ play: boolean }>>> = {
  turbo: TurboViz,
  devsense: DevSenseViz,
  studygraph: StudyGraphViz,
};

function RepoLink({ project }: { project: Project }) {
  const gh = useGithubRepos(false);
  const repo = gh.status === "ready" ? findRepo(gh.repos, project.repoCandidates) : undefined;
  if (repo) {
    return (
      <a className={styles.repo} href={repo.html_url} target="_blank" rel="noopener noreferrer" aria-label={`${project.name} repository on GitHub (opens in new tab)`}>
        <span className={styles.repoDot} aria-hidden />
        github.com/{profile.github.user}/{repo.name}
        <span aria-hidden>↗</span>
      </a>
    );
  }
  return (
    <span className={styles.repoWrap}>
      {/* EDIT: no public repository matched this project yet; add its exact name to repoCandidates in src/lib/content.ts */}
      <a className={styles.repo} href={profile.github.url} target="_blank" rel="noopener noreferrer" aria-label={`GitHub profile (repository link for ${project.name} not added yet)`}>
        github.com/{profile.github.user}
        <span aria-hidden>↗</span>
      </a>
      <span className="placeholder">[ADD REPO URL]</span>
    </span>
  );
}

function ProjectRow({ project, defaultOpen }: { project: Project; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen);
  const [hover, setHover] = useState(false);
  const [inView, setInView] = useState(false);
  const touch = useMediaQuery("(hover: none)");
  const ref = useRef<HTMLElement>(null);
  const panelId = useId();
  const Viz = VIZ[project.id];
  const flagship = project.id === "turbo";
  const compact = !Viz;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Desktop: diagrams play on hover/focus. Touch: they play while on screen.
  const play = inView && (hover || touch);

  return (
    <article
      ref={ref}
      className={`${styles.row} glow ${flagship ? styles.flagship : ""} ${compact ? styles.compact : ""} ${open ? styles.open : ""}`}
      aria-labelledby={`${panelId}-name`}
      onPointerMove={trackGlow}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setHover(false);
      }}
      data-project-row
    >
      <div className={styles.gridBg} aria-hidden />
      <div className={styles.top}>
        <div className={styles.head}>
          <p className={styles.meta}>
            <ScrambleText text={project.code} className={styles.code} trigger="hover" />
            <span>{project.category}</span>
            {flagship && <span className={styles.flag}>flagship</span>}
          </p>
          <h3 id={`${panelId}-name`} className={styles.name}>
            {project.name}
          </h3>
          <p className={styles.title}>{project.title}</p>
          <p className={styles.positioning}>{project.positioning}</p>
          <ul className={`tag-list ${styles.stack}`} aria-label="Technologies">
            {project.stack.map((t, i) => (
              <li key={t} className={`tag ${i === 0 ? "tag-accent" : ""}`}>
                {t}
              </li>
            ))}
          </ul>
          <button type="button" className={styles.toggle} aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((o) => !o)}>
            <span className={styles.plus} aria-hidden />
            {open ? "Hide case study" : "Read case study"}
          </button>
        </div>

        {Viz && (
          <figure className={styles.viz}>
            <figcaption className={styles.vizCap}>
              <span>conceptual diagram</span>
              <span className={play ? styles.liveOn : styles.liveOff}>{touch ? "● live" : play ? "● running" : "○ hover to run"}</span>
            </figcaption>
            <div className={styles.vizScroll}>
              <Viz play={play} />
            </div>
          </figure>
        )}
      </div>

      <div id={panelId} className={styles.panel} inert={!open}>
        <div className={styles.panelInner}>
          <div className={styles.cs}>
            <section className={styles.block}>
              <h4>Problem</h4>
              <p>{project.problem}</p>
            </section>
            <section className={styles.block}>
              <h4>Approach</h4>
              <ul>
                {project.approach.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </section>
            <section className={styles.block}>
              <h4>Outcome</h4>
              <ul>
                {project.outcome.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </section>
          </div>

          {project.benchmarks && (
            <div className={styles.bench} role="group" aria-label="Benchmarks, not yet measured">
              <p className={styles.benchHead}>
                <span>benchmarks</span>
                <span>not yet measured · placeholders</span>
              </p>
              <dl>
                {project.benchmarks.map((b) => (
                  <div key={b.label}>
                    <dt>{b.label}</dt>
                    <dd>
                      <span className="placeholder">{b.placeholder}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <div className={styles.foot}>
            <RepoLink project={project} />
          </div>
        </div>
      </div>
    </article>
  );
}

export function Projects() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-project-row]").forEach((row) => {
          gsap.from(row, { y: 60, autoAlpha: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: row, start: "top 88%" } });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="projects" ref={root} className="section" aria-labelledby="projects-title" style={{ borderTop: "1px solid var(--line)" }}>
      <div className="wrap">
        <div className="section-head">
          <SectionLabel index="03" label="projects" />
          <div>
            <h2 id="projects-title" className="section-title">
              Systems I&apos;ve built, from the metal up.
            </h2>
            <p className="section-lede">
              Each one is a case study: the problem, how I built it, and what it can do today. The diagrams show how each system
              works conceptually. Repository links come live from GitHub.
            </p>
          </div>
        </div>
        <div className={styles.list}>
          {projects.map((p, i) => (
            <ProjectRow key={p.id} project={p} defaultOpen={i === 0} />
          ))}
        </div>
      </div>
    </section>
  );
}
