"use client";

import { useEffect, useRef, useState } from "react";
import { research } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useMediaQuery";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { trackGlow } from "@/components/ui/glow";
import styles from "./ResearchLab.module.css";

/** Steps `count` states forward every `ms` while visible, unless motion is reduced or the user took control. */
function useAutoStep(count: number, ms: number, active: boolean) {
  const [i, setI] = useState(0);
  const [manual, setManual] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!active || manual || reduced) return;
    const id = window.setInterval(() => setI((x) => (x + 1) % count), ms);
    return () => window.clearInterval(id);
  }, [active, manual, reduced, count, ms]);
  const pick = (n: number) => {
    setManual(true);
    setI(n);
  };
  return [i, pick] as const;
}

/* ---------- M/01 Efficient inference ---------- */
const STAGES = [
  { k: "Input", d: "Raw text arrives from the user, or the token generated in the previous step." },
  { k: "Tokenization", d: "Text is split into tokens and mapped to integer IDs from the model's vocabulary." },
  { k: "Transformer", d: "Stacked attention and feed-forward layers turn token embeddings into a distribution over the next token." },
  { k: "KV Cache", d: "Keys and values for earlier tokens are kept, so each new token attends to them without recomputing the whole sequence." },
  { k: "Output", d: "A token is chosen from the distribution and fed back in, one step at a time, until the response is complete." },
];

function InferencePipeline({ active }: { active: boolean }) {
  const [i, pick] = useAutoStep(STAGES.length, 2200, active);
  return (
    <div className={styles.module}>
      <ol className={styles.pipe}>
        {STAGES.map((s, n) => (
          <li key={s.k}>
            <button type="button" aria-pressed={i === n} className={`${styles.stage} ${i === n ? styles.on : ""} ${n < i ? styles.done : ""}`} onClick={() => pick(n)}>
              <span className={styles.stageN}>0{n + 1}</span>
              {s.k}
            </button>
          </li>
        ))}
      </ol>
      <p className={styles.explain} aria-live="polite">
        <span className={styles.explainK}>{STAGES[i].k}</span> {STAGES[i].d}
      </p>
    </div>
  );
}

/* ---------- M/02 Dynamic routing (illustrative) ---------- */
type Level = 1 | 2 | 3;
const QUERIES: { q: string; need: Record<"latency" | "cost" | "quality" | "reliability", Level>; to: number; why: string }[] = [
  { q: "short factual lookup", need: { latency: 3, cost: 3, quality: 1, reliability: 2 }, to: 0, why: "Speed and cost matter most, so a small, fast model is enough." },
  { q: "multi-file code change", need: { latency: 1, cost: 1, quality: 3, reliability: 3 }, to: 2, why: "Correctness dominates, so the router pays for the most capable model." },
  { q: "summarise a long thread", need: { latency: 2, cost: 2, quality: 2, reliability: 2 }, to: 1, why: "Balanced requirements land on a mid-sized model." },
];
const ENDPOINTS = ["small · fast", "mid · balanced", "large · capable"];
const LEVEL = ["", "low", "medium", "high"];

function RoutingViz({ active }: { active: boolean }) {
  const [i, pick] = useAutoStep(QUERIES.length, 3200, active);
  const q = QUERIES[i];
  const ys = [40, 110, 180];
  return (
    <div className={styles.module}>
      <div className={styles.chipsRow} role="group" aria-label="Choose an example query">
        {QUERIES.map((x, n) => (
          <button key={x.q} type="button" aria-pressed={i === n} className={`${styles.chip} ${i === n ? styles.chipOn : ""}`} onClick={() => pick(n)}>
            {x.q}
          </button>
        ))}
      </div>
      <div className={styles.routeGrid}>
        <svg viewBox="0 0 360 220" className={styles.routeSvg} role="img" aria-label={`Illustrative routing: "${q.q}" is sent to the ${ENDPOINTS[q.to]} model. ${q.why}`}>
          <defs>
            {ys.map((y, n) => (
              <path key={n} id={`rt-${n}`} d={`M 64 110 L 150 110 C 200 110 200 ${y} 250 ${y}`} />
            ))}
          </defs>
          <rect x="6" y="92" width="58" height="36" rx="6" className={styles.svgBox} />
          <text x="35" y="114" textAnchor="middle" className={styles.svgLabel}>query</text>
          <path d="M 150 92 L 168 110 L 150 128 L 132 110 Z" className={styles.svgRouter} />
          <text x="150" y="146" textAnchor="middle" className={styles.svgTiny}>router</text>
          {ys.map((y, n) => (
            <g key={n}>
              <use href={`#rt-${n}`} className={q.to === n ? styles.routeOn : styles.routeOff} />
              <rect x="250" y={y - 18} width="104" height="36" rx="6" className={q.to === n ? styles.svgBoxOn : styles.svgBox} />
              <text x="302" y={y + 4} textAnchor="middle" className={q.to === n ? styles.svgLabelOn : styles.svgLabel}>
                {ENDPOINTS[n]}
              </text>
            </g>
          ))}
          <circle key={i} r="4" className={styles.packet}>
            <animateMotion dur="1.4s" repeatCount="indefinite">
              <mpath href={`#rt-${q.to}`} />
            </animateMotion>
          </circle>
        </svg>
        <dl className={styles.needs}>
          {(Object.keys(q.need) as (keyof typeof q.need)[]).map((k) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>
                <span className={styles.meter} aria-hidden>
                  {[1, 2, 3].map((n) => (
                    <i key={n} className={n <= q.need[k] ? styles.meterOn : undefined} />
                  ))}
                </span>
                <span className={styles.meterLabel}>{LEVEL[q.need[k]]} priority</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <p className={styles.explain} aria-live="polite">
        {q.why} <span className={styles.note}>Illustrative example, not measured data.</span>
      </p>
    </div>
  );
}

/* ---------- M/03 Systems stack ---------- */
const LAYERS = [
  { k: "Inference performance", d: "What users feel: latency, throughput and memory footprint. It is the product of every layer below." },
  { k: "Model architecture", d: "Design choices change the cost of running a model. GQA shrinks the KV cache; RoPE encodes position without learned position embeddings." },
  { k: "Compute", d: "Kernels decide how well the hardware is used: SIMD vectorisation, multithreading and how work is split." },
  { k: "Memory", d: "Weights are read for every generated token, so bandwidth, layout and zero-copy loading matter as much as raw compute." },
  { k: "Hardware", d: "Cores, SIMD width, caches and accelerators set the ceiling everything above has to fit under." },
];

function SystemsStack() {
  const [i, setI] = useState(3);
  return (
    <div className={styles.module}>
      <ol className={styles.stack}>
        {LAYERS.map((l, n) => (
          <li key={l.k}>
            <button
              type="button"
              aria-pressed={i === n}
              className={`${styles.layer} ${i === n ? styles.on : ""} ${Math.abs(i - n) === 1 ? styles.near : ""}`}
              style={{ width: `${70 + n * 7.5}%` }}
              onPointerEnter={() => setI(n)}
              onFocus={() => setI(n)}
              onClick={() => setI(n)}
            >
              <span className={styles.layerN}>L{LAYERS.length - n}</span>
              {l.k}
            </button>
          </li>
        ))}
      </ol>
      <p className={styles.explain} aria-live="polite">
        <span className={styles.explainK}>{LAYERS[i].k}</span> {LAYERS[i].d}
      </p>
    </div>
  );
}

/* ---------- M/04 Agent loop ---------- */
const LOOP = [
  { k: "User request", d: "A goal arrives in natural language." },
  { k: "Context retrieval", d: "The agent gathers what it needs: files, records, or structured data exposed through MCP." },
  { k: "Model reasoning", d: "The model plans the next step and decides whether a tool is needed." },
  { k: "Tool execution", d: "A tool runs against the real environment, and the result goes back into context." },
  { k: "Response", d: "Once the goal is met, the agent answers. Otherwise the loop runs again." },
];

function AgentLoop({ active }: { active: boolean }) {
  const [i, pick] = useAutoStep(LOOP.length, 1800, active);
  const R = 92;
  const C = 120;
  const pts = LOOP.map((_, n) => {
    const a = (n / LOOP.length) * Math.PI * 2 - Math.PI / 2;
    return [C + Math.cos(a) * R, C + Math.sin(a) * R];
  });
  return (
    <div className={`${styles.module} ${styles.loopWrap}`}>
      <div className={styles.loopFig}>
        <svg viewBox="0 0 240 240" className={styles.loopSvg} aria-hidden>
          <circle cx={C} cy={C} r={R} className={styles.loopRing} />
          <circle cx={C} cy={C} r={R} className={styles.loopArc} style={{ strokeDashoffset: `${(1 - (i + 1) / LOOP.length) * 2 * Math.PI * R}`, strokeDasharray: `${2 * Math.PI * R}` }} transform={`rotate(-90 ${C} ${C})`} />
          {pts.map(([x, y], n) => (
            <circle key={n} cx={x} cy={y} r={n === i ? 7 : 4.5} className={n === i ? styles.loopNodeOn : styles.loopNode} />
          ))}
          <text x={C} y={C - 4} textAnchor="middle" className={styles.svgTiny}>agent</text>
          <text x={C} y={C + 12} textAnchor="middle" className={styles.svgLabel}>loop</text>
        </svg>
        {pts.map(([x, y], n) => (
          <button
            key={LOOP[n].k}
            type="button"
            aria-pressed={i === n}
            className={`${styles.loopBtn} ${i === n ? styles.on : ""}`}
            style={{ left: `${(x / 240) * 100}%`, top: `${(y / 240) * 100}%` }}
            onClick={() => pick(n)}
          >
            {LOOP[n].k}
          </button>
        ))}
      </div>
      <p className={styles.explain} aria-live="polite">
        <span className={styles.explainK}>
          {String(i + 1).padStart(2, "0")} · {LOOP[i].k}
        </span>{" "}
        {LOOP[i].d}
      </p>
    </div>
  );
}

function ModuleCard({ index, children }: { index: number; children: (active: boolean) => React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { rootMargin: "-10% 0px" });
  const r = research[index];
  return (
    <article ref={ref} className={`${styles.card} glow`} onPointerMove={trackGlow} data-lab aria-labelledby={`lab-${r.id}`}>
      <header className={styles.cardHead}>
        <p className={styles.cardMeta}>
          <span className={styles.code}>{r.code}</span>
          <span>current interest</span>
          <span className={styles.related}>{r.related === "Exploring" ? "exploring" : `related: ${r.related}`}</span>
        </p>
        <h3 id={`lab-${r.id}`} className={styles.cardTitle}>
          {r.title}
        </h3>
        <ul className={styles.points}>
          {r.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </header>
      {children(inView)}
    </article>
  );
}

export function ResearchLab() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-lab]").forEach((el, n) => {
          gsap.from(el, { y: 50, autoAlpha: 0, duration: 1, delay: (n % 2) * 0.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%" } });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="research" ref={root} className="section" aria-labelledby="research-title" style={{ borderTop: "1px solid var(--line)" }}>
      <div className="wrap">
        <div className="section-head">
          <SectionLabel index="05" label="research lab" />
          <div>
            <h2 id="research-title" className="section-title">
              Currently exploring
            </h2>
            <p className="section-lede">
              Four questions I&apos;m reading about and building toward. These are open interests, not published research. Every
              module is interactive, so pick a stage to see how it works.
            </p>
          </div>
        </div>
        <div className={styles.grid}>
          <ModuleCard index={0}>{(a) => <InferencePipeline active={a} />}</ModuleCard>
          <ModuleCard index={1}>{(a) => <RoutingViz active={a} />}</ModuleCard>
          <ModuleCard index={2}>{() => <SystemsStack />}</ModuleCard>
          <ModuleCard index={3}>{(a) => <AgentLoop active={a} />}</ModuleCard>
        </div>
      </div>
    </section>
  );
}
