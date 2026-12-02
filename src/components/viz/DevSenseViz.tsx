"use client";

import { useRef } from "react";
import { useSvgPlayback } from "./useSvgPlayback";
import s from "./Viz.module.css";

/** Conceptual agent loop for DevSense CLI: query → context → provider selection → tools → answer. */
export function DevSenseViz({ play }: { play: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  useSvgPlayback(ref, play);

  return (
    <svg ref={ref} viewBox="0 0 450 300" className={`${s.viz} ${play ? s.playing : ""}`} role="img" aria-labelledby="ds-title ds-desc">
      <title id="ds-title">DevSense CLI workflow (conceptual)</title>
      <desc id="ds-desc">
        A developer runs a query in the terminal. DevSense retrieves project context, a modular provider layer selects one of
        several LLM providers, the agent executes tools, loops back if needed, and returns the analysis to the developer.
      </desc>
      <defs>
        <marker id="ds-arrow" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 L6 3 L0 6z" className={s.arrow} />
        </marker>
        <path id="ds-main" d="M 110 56 V 112 H 335 V 236 H 112" />
      </defs>

      {/* developer */}
      <rect x="10" y="12" width="200" height="44" rx="6" className={s.box} />
      <text x="22" y="29" className={s.tiny}>developer</text>
      <text x="22" y="46" className={s.label}>
        <tspan className={s.accentText}>$</tspan> devsense &lt;query&gt;
      </text>
      <path d="M 110 56 V 80" className={s.wire} markerEnd="url(#ds-arrow)" />

      {/* context retrieval */}
      <rect x="10" y="82" width="200" height="62" rx="6" className={s.box} />
      <text x="22" y="99" className={s.tiny}>context retrieval</text>
      {["src/", "README", "config"].map((f, i) => (
        <g key={f}>
          <rect x={22 + i * 60} y="108" width="52" height="24" rx="4" className={s.box} />
          <rect x={22 + i * 60} y="108" width="52" height="24" rx="4" fill="var(--accent-2)" opacity="0">
            <animate attributeName="opacity" values="0;0.28;0" dur="1.8s" begin={`${i * 0.25}s`} repeatCount="indefinite" />
          </rect>
          <text x={48 + i * 60} y="124" textAnchor="middle" className={s.small}>{f}</text>
        </g>
      ))}
      <path d="M 210 112 H 238" className={s.wire} markerEnd="url(#ds-arrow)" />

      {/* provider layer */}
      <rect x="240" y="40" width="190" height="130" rx="8" className={`${s.box} ${s.boxCore}`} />
      <text x="252" y="57" className={s.tiny}>provider layer</text>
      <rect x="252" y="68" width="166" height="26" rx="13" fill="var(--accent)" opacity="0.16">
        <animate attributeName="y" values="68;68;100;100;132;132;68" keyTimes="0;0.25;0.33;0.58;0.66;0.92;1" dur="4.5s" repeatCount="indefinite" />
      </rect>
      {["LLM provider A", "LLM provider B", "LLM provider C"].map((p, i) => (
        <g key={p}>
          <rect x="252" y={68 + i * 32} width="166" height="26" rx="13" className={s.box} fill="none" />
          <text x="335" y={85 + i * 32} textAnchor="middle" className={s.small}>{p}</text>
        </g>
      ))}
      <text x="335" y="186" textAnchor="middle" className={`${s.tiny} ${s.detail}`}>modular · swappable</text>
      <path d="M 335 170 V 204" className={s.wire} markerEnd="url(#ds-arrow)" />

      {/* tool execution */}
      <rect x="240" y="206" width="190" height="60" rx="6" className={s.box} />
      <text x="252" y="223" className={s.tiny}>tool execution</text>
      {["tool call", "tool call", "result"].map((t, i) => (
        <g key={i}>
          <rect x={252 + i * 58} y="232" width="52" height="22" rx="4" className={s.box} />
          <rect x={252 + i * 58} y="232" width="52" height="22" rx="4" fill="var(--accent)" opacity="0">
            <animate attributeName="opacity" values="0;0.3;0" dur="1.5s" begin={`${0.6 + i * 0.3}s`} repeatCount="indefinite" />
          </rect>
          <text x={278 + i * 58} y="247" textAnchor="middle" className={s.small}>{t}</text>
        </g>
      ))}
      {/* agent loop back to the model */}
      <path d="M 430 236 H 442 V 105 H 432" className={s.wireDash} markerEnd="url(#ds-arrow)" />
      <text x="446" y="172" className={`${s.tiny} ${s.detail}`} transform="rotate(90 446 172)" textAnchor="middle">agent loop</text>

      {/* answer */}
      <path d="M 240 236 H 212" className={s.wire} markerEnd="url(#ds-arrow)" />
      <rect x="10" y="206" width="200" height="60" rx="6" className={`${s.box} ${s.boxBlue}`} />
      <text x="22" y="223" className={s.tiny}>output</text>
      <text x="22" y="244" className={s.label}>context-aware analysis</text>
      <text x="22" y="258" className={s.small}>back to the developer</text>
      <path d="M 10 236 H 2 V 34 H 8" className={s.wireDash} markerEnd="url(#ds-arrow)" />

      {[0, 1.3].map((b) => (
        <g key={b}>
          <circle r="7" className={s.packetGlow}>
            <animateMotion dur="2.6s" begin={`${b}s`} repeatCount="indefinite">
              <mpath href="#ds-main" />
            </animateMotion>
          </circle>
          <circle r="3" className={s.packet}>
            <animateMotion dur="2.6s" begin={`${b}s`} repeatCount="indefinite">
              <mpath href="#ds-main" />
            </animateMotion>
          </circle>
        </g>
      ))}
    </svg>
  );
}
