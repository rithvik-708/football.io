"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { navItems } from "@/lib/content";
import { useGithubRepos } from "@/hooks/useGithubRepos";
import styles from "./Nav.module.css";

const useIsoLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Nav() {
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const [bar, setBar] = useState<{ x: number; w: number } | null>(null);
  const gh = useGithubRepos(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = new Set<string>(navItems.map((n) => n.id));
    const sections = document.querySelectorAll<HTMLElement>("main section[id]");
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (!en.isIntersecting) continue;
          const id = en.target.id;
          if (id === "hero") setActive(null);
          else if (id === "achievements") setActive("projects");
          else if (ids.has(id)) setActive(id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useIsoLayout(() => {
    const measure = () => {
      const el = active ? listRef.current?.querySelector<HTMLElement>(`a[href="#${active}"]`) : null;
      if (!el || !listRef.current) return setBar(null);
      const pr = listRef.current.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      setBar({ x: r.left - pr.left, w: r.width });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const mq = window.matchMedia("(min-width: 901px)");
    const onMq = () => {
      if (mq.matches) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [open]);

  const status =
    gh.status === "ready"
      ? { cls: styles.ok, text: "github api · online" }
      : gh.status === "error"
        ? { cls: styles.warn, text: gh.error.kind === "rate-limit" ? "github api · rate-limited" : "github api · offline" }
        : { cls: styles.idle, text: "github api · connecting" };

  return (
    <header className={`${styles.header} ${scrolled ? styles.scrolled : ""}`}>
      <div className={`wrap ${styles.inner}`}>
        <a className={styles.brand} href="#hero" aria-label="Rithvik, back to top">
          <span className={styles.prompt} aria-hidden>
            ~/
          </span>
          rithvik
          <span className={styles.caret} aria-hidden />
        </a>

        <p className={`${styles.status} ${status.cls}`} role="status">
          <span className={styles.dot} aria-hidden />
          {status.text}
        </p>

        <button
          className={styles.toggle}
          type="button"
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <span />
        </button>

        <nav id="site-menu" className={`${styles.nav} ${open ? styles.open : ""}`} aria-label="Primary">
          <ul
            ref={listRef}
            className={styles.list}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("a")) setOpen(false);
            }}
          >
            {navItems.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} className={styles.link} aria-current={active === n.id ? "location" : undefined}>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          {bar && <span aria-hidden className={styles.bar} style={{ transform: `translateX(${bar.x}px)`, width: bar.w }} />}
        </nav>
      </div>
    </header>
  );
}
