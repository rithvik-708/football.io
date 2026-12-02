"use client";

import { useRef } from "react";
import { useSvgPlayback } from "./useSvgPlayback";
import s from "./Viz.module.css";

/** Conceptual MCP architecture for StudyGraph: agent ⇄ tool-calling layer ⇄ MCP server ⇄ SQLite/Drizzle. */
export function StudyGraphViz({ play }: { play: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  useSvgPlayback(ref, play);
  const resources = ["syllabi", "progress", "sessions", "exams"];

  return (
    <svg ref={ref} viewBox="0 0 450 300" className={`${s.viz} ${play ? s.playing : ""}`} role="img" aria-labelledby="sg-title sg-desc">
      <title id="sg-title">StudyGraph MCP architecture (conceptual)</title>
      <desc id="sg-desc">
        An AI agent backed by Anthropic or NVIDIA NIM calls tools through a provider-agnostic tool-calling layer. Requests go to a
        TypeScript MCP server that exposes syllabi, progress, study sessions and exams stored in SQLite through Drizzle ORM.
        Results flow back, and every call is recorded in an execution transcript.
      </desc>
      <defs>
        <marker id="sg-arrow" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 L6 3 L0 6z" className={s.arrow} />
        </marker>
        <path id="sg-req" d="M 110 70 H 340 V 148" />
        <path id="sg-res" d="M 330 148 V 82 H 110" />
      </defs>

      {/* agent */}
      <rect x="10" y="40" width="100" height="60" rx="8" className={`${s.box} ${s.boxBlue}`} />
      <text x="60" y="64" textAnchor="middle" className={s.label}>AI agent</text>
      <text x="60" y="80" textAnchor="middle" className={s.small}>Anthropic</text>
      <text x="60" y="92" textAnchor="middle" className={s.small}>NVIDIA NIM</text>

      {/* tool-calling layer */}
      <rect x="140" y="40" width="120" height="60" rx="8" className={s.box} />
      <text x="200" y="64" textAnchor="middle" className={s.label}>tool-calling</text>
      <text x="200" y="80" textAnchor="middle" className={s.small}>provider-agnostic</text>
      <path d="M 110 66 H 138" className={s.wire} markerEnd="url(#sg-arrow)" />
      <path d="M 140 84 H 112" className={s.wire} markerEnd="url(#sg-arrow)" />

      <path d="M 260 66 H 336 V 146" className={s.wireAccent} markerEnd="url(#sg-arrow)" />
      <path d="M 326 146 V 84 H 262" className={s.wireDash} markerEnd="url(#sg-arrow)" />
      <text x="298" y="58" textAnchor="middle" className={`${s.tiny} ${s.detail}`}>tools/call</text>

      {/* MCP server */}
      <rect x="196" y="148" width="244" height="80" rx="8" className={`${s.box} ${s.boxCore}`} />
      <text x="210" y="166" className={s.tiny}>mcp server · typescript</text>
      {resources.map((r, i) => (
        <g key={r}>
          <rect x={210 + i * 56} y="176" width="50" height="22" rx="11" className={s.box} />
          <rect x={210 + i * 56} y="176" width="50" height="22" rx="11" fill="var(--accent)" opacity="0">
            <animate attributeName="opacity" values="0;0.3;0" dur="2.4s" begin={`${0.9 + i * 0.4}s`} repeatCount="indefinite" />
          </rect>
          <text x={235 + i * 56} y="191" textAnchor="middle" className={s.small}>{r}</text>
        </g>
      ))}
      <text x="210" y="217" className={`${s.small} ${s.detail}`}>resources + tools exposed over MCP</text>

      {/* storage */}
      <path d="M 318 228 V 250" className={s.wire} markerEnd="url(#sg-arrow)" />
      <rect x="248" y="252" width="140" height="40" rx="6" className={s.box} />
      <text x="318" y="270" textAnchor="middle" className={s.label}>SQLite</text>
      <text x="318" y="284" textAnchor="middle" className={s.small}>via Drizzle ORM</text>

      {/* transcript */}
      <rect x="10" y="130" width="160" height="162" rx="8" className={s.box} />
      <text x="22" y="148" className={s.tiny}>execution transcript</text>
      {[
        ["→", "call", "syllabi"],
        ["←", "result", "data"],
        ["→", "call", "sessions"],
        ["←", "result", "data"],
        ["→", "call", "exams"],
        ["←", "result", "data"],
      ].map(([dir, k, v], i) => (
        <text key={i} x="22" y={170 + i * 19} className={s.small} opacity="0.25">
          <tspan className={dir === "→" ? s.blueText : s.accentText}>{dir} </tspan>
          {k} <tspan fill="var(--text)">{v}</tspan>
          <animate attributeName="opacity" values="0.25;1;1;0.25" keyTimes="0;0.1;0.7;1" dur="4.8s" begin={`${i * 0.4}s`} repeatCount="indefinite" />
        </text>
      ))}

      {[0, 1.4].map((b) => (
        <circle key={`q${b}`} r="3" className={s.packet}>
          <animateMotion dur="2.8s" begin={`${b}s`} repeatCount="indefinite">
            <mpath href="#sg-req" />
          </animateMotion>
        </circle>
      ))}
      {[0.7, 2.1].map((b) => (
        <circle key={`r${b}`} r="3" className={s.packetMint}>
          <animateMotion dur="2.8s" begin={`${b}s`} repeatCount="indefinite">
            <mpath href="#sg-res" />
          </animateMotion>
        </circle>
      ))}
    </svg>
  );
}
