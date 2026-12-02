"use client";

import { useMemo, useState } from "react";
import { skillCategories, skills, type Skill, type SkillCategory } from "@/lib/content";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { SectionLabel } from "@/components/ui/SectionLabel";
import styles from "./Skills.module.css";

const CENTERS: Record<SkillCategory, [number, number]> = {
  programming: [10.5, 9],
  ml: [30.25, 9],
  ai: [50, 9],
  systems: [69.75, 9],
  backend: [89.5, 9],
};

/** Each category is a column hanging from its hub, nodes gently zig-zagging so links stay readable. */
function layout() {
  const pos = new Map<string, [number, number]>();
  for (const cat of skillCategories) {
    const [cx, cy] = CENTERS[cat.id];
    skills
      .filter((s) => s.cat === cat.id)
      .forEach((s, i) => pos.set(s.id, [cx + (i % 2 ? 2.6 : -2.6), cy + 14 + i * 10.4]));
  }
  return pos;
}

const pos = layout();

function related(id: string): Set<string> {
  const out = new Set<string>();
  const s = skills.find((x) => x.id === id);
  s?.links?.forEach((l) => out.add(l));
  skills.forEach((x) => x.links?.includes(id) && out.add(x.id));
  return out;
}

export function Skills() {
  const [active, setActive] = useState<Skill | null>(null);
  const [cat, setCat] = useState<SkillCategory | null>(null);
  const compact = useMediaQuery("(max-width: 760px)");
  const rel = useMemo(() => (active ? related(active.id) : new Set<string>()), [active]);
  const focusCat = active?.cat ?? cat;

  const edges = useMemo(() => {
    const e: { a: string; b: string; kind: "rel" | "cat" }[] = [];
    if (active) rel.forEach((b) => e.push({ a: active.id, b, kind: "rel" }));
    return e;
  }, [active, rel]);

  const select = (s: Skill | null) => setActive(s);
  const catLabel = (c: SkillCategory) => skillCategories.find((x) => x.id === c)?.label ?? c;

  return (
    <section id="skills" className="section" aria-labelledby="skills-title" style={{ borderTop: "1px solid var(--line)" }}>
      <div className="wrap">
        <div className="section-head">
          <SectionLabel index="06" label="skills" />
          <div>
            <h2 id="skills-title" className="section-title">
              A connected toolkit.
            </h2>
            <p className="section-lede">Hover or focus a technology to see where I&apos;ve used it and what it connects to. No percentage bars.</p>
          </div>
        </div>

        <div className={styles.legend} role="group" aria-label="Filter by category">
          {skillCategories.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={cat === c.id}
              className={`${styles.legendBtn} ${focusCat === c.id ? styles.legendOn : ""}`}
              data-cat={c.id}
              onClick={() => setCat((x) => (x === c.id ? null : c.id))}
              onPointerEnter={() => setCat(c.id)}
              onPointerLeave={() => setCat(null)}
            >
              <span className={styles.swatch} aria-hidden />
              {c.label}
            </button>
          ))}
        </div>

        {compact ? (
          <div className={styles.groups}>
            {skillCategories.map((c) => (
              <div key={c.id} className={`${styles.group} ${focusCat && focusCat !== c.id ? styles.dim : ""}`} data-cat={c.id}>
                <h3 className={styles.groupTitle}>{c.label}</h3>
                <ul className="tag-list">
                  {skills
                    .filter((s) => s.cat === c.id)
                    .map((s) => (
                      <li key={s.id}>
                        <button
                          type="button"
                          className={`${styles.chip} ${active?.id === s.id ? styles.chipOn : ""} ${rel.has(s.id) ? styles.chipRel : ""}`}
                          aria-pressed={active?.id === s.id}
                          onClick={() => select(active?.id === s.id ? null : s)}
                        >
                          {s.name}
                        </button>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.field} onPointerLeave={() => select(null)}>
            <svg className={styles.edges} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
              {skillCategories.map((c) =>
                skills
                  .filter((s) => s.cat === c.id)
                  .map((s, i, arr) => {
                    const [x, y] = pos.get(s.id)!;
                    // Chain each node to the one above it (the first hangs from the hub).
                    const [cx, cy] = i === 0 ? CENTERS[c.id] : pos.get(arr[i - 1].id)!;
                    return (
                      <line
                        key={s.id}
                        x1={cx}
                        y1={cy}
                        x2={x}
                        y2={y}
                        className={`${styles.spoke} ${focusCat === c.id ? styles.spokeOn : ""}`}
                        data-cat={c.id}
                        vectorEffect="non-scaling-stroke"
                      />
                    );
                  }),
              )}
              {edges.map(({ a, b }) => {
                const [x1, y1] = pos.get(a)!;
                const [x2, y2] = pos.get(b)!;
                return <line key={`${a}-${b}`} x1={x1} y1={y1} x2={x2} y2={y2} className={styles.rel} vectorEffect="non-scaling-stroke" pathLength={1} />;
              })}
            </svg>

            {skillCategories.map((c) => (
              <span
                key={c.id}
                className={`${styles.hub} ${focusCat === c.id ? styles.hubOn : ""}`}
                data-cat={c.id}
                style={{ left: `${CENTERS[c.id][0]}%`, top: `${CENTERS[c.id][1]}%` }}
                aria-hidden
              >
                {c.label}
              </span>
            ))}

            <ul className={styles.nodes} aria-label="Technologies">
              {skills.map((s) => {
                const [x, y] = pos.get(s.id)!;
                const state =
                  active?.id === s.id ? styles.nodeOn : rel.has(s.id) ? styles.nodeRel : focusCat && focusCat !== s.cat ? styles.nodeDim : focusCat === s.cat ? styles.nodeCat : "";
                return (
                  <li key={s.id} style={{ left: `${x}%`, top: `${y}%` }} className={styles.nodeWrap}>
                    <button
                      type="button"
                      className={`${styles.node} ${state}`}
                      data-cat={s.cat}
                      aria-describedby="skill-detail"
                      onPointerEnter={() => select(s)}
                      onFocus={() => select(s)}
                      onBlur={() => select(null)}
                      onClick={() => select(s)}
                    >
                      <span className={styles.dot} aria-hidden />
                      {s.name}
                      <span className="sr-only">, {catLabel(s.cat)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <div id="skill-detail" className={styles.detail} aria-live="polite">
          {active ? (
            <>
              <p className={styles.detailK} data-cat={active.cat}>
                {catLabel(active.cat)} <span aria-hidden>/</span> {active.name}
              </p>
              <p className={styles.detailV}>{active.note}</p>
              {rel.size > 0 && (
                <p className={styles.detailRel}>
                  connects to: {[...rel].map((id) => skills.find((s) => s.id === id)?.name).join(" · ")}
                </p>
              )}
            </>
          ) : (
            <p className={styles.detailIdle}>
              <span aria-hidden>› </span>
              {skills.length} technologies across {skillCategories.length} categories. Select one to inspect it.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
