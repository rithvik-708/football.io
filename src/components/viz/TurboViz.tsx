"use client";

import { useRef } from "react";
import { useSvgPlayback } from "./useSvgPlayback";
import s from "./Viz.module.css";

/**
 * Conceptual inference path for Turbo.cpp: GGUF weights mapped with mmap(),
 * a decoder stack (GQA, RoPE, feed-forward) backed by a dynamic KV cache,
 * AVX2 SIMD lanes and OpenMP threads, and the autoregressive loop.
 */
export function TurboViz({ play }: { play: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  useSvgPlayback(ref, play);
  const lanes = Array.from({ length: 8 });
  const threads = Array.from({ length: 4 });

  return (
    <svg
      ref={ref}
      viewBox="0 0 680 320"
      className={`${s.viz} ${play ? s.playing : ""}`}
      role="img"
      aria-labelledby="turbo-viz-title turbo-viz-desc"
    >
      <title id="turbo-viz-title">Turbo.cpp inference path (conceptual)</title>
      <desc id="turbo-viz-desc">
        GGUF weights are memory-mapped with zero copy, pass through a Transformer decoder with grouped query attention, rotary
        positional embeddings and a feed-forward layer, read and write a dynamic KV cache, run on AVX2 SIMD lanes and OpenMP
        threads, and produce the next token, which loops back into the decoder.
      </desc>
      <defs>
        <marker id="tz-arrow" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 L6 3 L0 6z" className={s.arrow} />
        </marker>
        <path id="tz-main" d="M 96 120 L 240 120 L 424 120 L 470 120 L 606 120" />
        <path id="tz-loop" d="M 639 142 V 302 H 222 V 126" />
        <path id="tz-kv" d="M 416 76 H 448 V 258 H 404" />
      </defs>

      {/* weights → mmap */}
      <rect x="8" y="98" width="88" height="44" rx="6" className={s.box} />
      <text x="52" y="117" textAnchor="middle" className={s.label}>model.gguf</text>
      <text x="52" y="132" textAnchor="middle" className={s.small}>weights on disk</text>
      <path d="M 96 120 H 116" className={s.wire} markerEnd="url(#tz-arrow)" />
      <rect x="118" y="98" width="88" height="44" rx="6" className={s.box} />
      <text x="162" y="117" textAnchor="middle" className={`${s.label} ${s.accentText}`}>mmap()</text>
      <text x="162" y="132" textAnchor="middle" className={s.small}>zero-copy</text>
      <path d="M 206 120 H 230" className={s.wire} markerEnd="url(#tz-arrow)" />

      {/* decoder stack */}
      <rect x="232" y="28" width="200" height="184" rx="8" className={`${s.box} ${s.boxCore}`} />
      <text x="244" y="45" className={s.tiny}>transformer decoder × N</text>
      {[
        { y: 56, t: "GQA attention", d: "shared K/V heads" },
        { y: 102, t: "RoPE", d: "rotary positions" },
        { y: 148, t: "feed-forward", d: "per-token MLP" },
      ].map((b, i) => (
        <g key={b.t}>
          <rect x="248" y={b.y} width="168" height="38" rx="5" className={s.box} />
          <rect x="248" y={b.y} width="168" height="38" rx="5" fill="var(--accent)" opacity="0">
            <animate attributeName="opacity" values="0;0.22;0" dur="2.4s" begin={`${i * 0.35}s`} repeatCount="indefinite" />
          </rect>
          <text x="260" y={b.y + 23} className={s.label}>{b.t}</text>
          <text x="404" y={b.y + 23} textAnchor="end" className={`${s.small} ${s.detail}`}>{b.d}</text>
        </g>
      ))}

      {/* KV cache */}
      <path d="M 416 76 H 448 V 258 H 404" className={s.wireDash} />
      <rect x="262" y="238" width="142" height="40" rx="6" className={`${s.box} ${s.boxBlue}`} />
      <text x="333" y="256" textAnchor="middle" className={`${s.label} ${s.blueText}`}>KV cache</text>
      <text x="333" y="270" textAnchor="middle" className={s.small}>dynamic · grows per token</text>
      <text x="456" y="232" className={`${s.tiny} ${s.detail}`}>read / write K,V</text>
      {[0, 1.1].map((b) => (
        <circle key={b} r="2.5" className={s.packet}>
          <animateMotion dur="2.2s" begin={`${b}s`} repeatCount="indefinite" keyPoints="0;1;0" keyTimes="0;0.5;1" calcMode="linear">
            <mpath href="#tz-kv" />
          </animateMotion>
        </circle>
      ))}

      <path d="M 432 120 H 468" className={s.wire} markerEnd="url(#tz-arrow)" />

      {/* kernels */}
      <rect x="470" y="28" width="122" height="184" rx="8" className={s.box} />
      <text x="482" y="45" className={s.tiny}>cpu kernels</text>
      <text x="482" y="64" className={`${s.label} ${s.accentText}`}>AVX2 SIMD</text>
      {lanes.map((_, i) => (
        <rect key={i} x={482 + i * 12.5} y="74" width="8" height="40" rx="1.5" className={s.lane} opacity="0.35">
          <animate attributeName="opacity" values="0.2;1;0.2" dur="0.9s" begin={`${i * 0.07}s`} repeatCount="indefinite" />
        </rect>
      ))}
      <text x="482" y="140" className={`${s.label} ${s.blueText}`}>OpenMP</text>
      {threads.map((_, i) => (
        <g key={i}>
          <rect x="482" y={150 + i * 13} width="98" height="6" rx="3" fill="rgba(255,255,255,0.05)" />
          <rect x="482" y={150 + i * 13} width="40" height="6" rx="3" className={s.thread}>
            <animate attributeName="width" values="6;98;6" dur="1.6s" begin={`${i * 0.18}s`} repeatCount="indefinite" />
          </rect>
        </g>
      ))}

      <path d="M 592 120 H 604" className={s.wire} markerEnd="url(#tz-arrow)" />
      <rect x="606" y="98" width="66" height="44" rx="22" className={`${s.box} ${s.boxCore}`} />
      <text x="639" y="117" textAnchor="middle" className={s.label}>next</text>
      <text x="639" y="131" textAnchor="middle" className={s.small}>token</text>

      {/* autoregressive loop */}
      <path d="M 639 142 V 302 H 222 V 126" className={s.wireDash} markerEnd="url(#tz-arrow)" />
      <text x="470" y="296" className={s.tiny}>autoregressive loop</text>

      {/* packets on the main path */}
      {[0, 0.8, 1.6].map((b) => (
        <g key={b}>
          <circle r="7" className={s.packetGlow}>
            <animateMotion dur="2.4s" begin={`${b}s`} repeatCount="indefinite">
              <mpath href="#tz-main" />
            </animateMotion>
          </circle>
          <circle r="3" className={s.packet}>
            <animateMotion dur="2.4s" begin={`${b}s`} repeatCount="indefinite">
              <mpath href="#tz-main" />
            </animateMotion>
          </circle>
        </g>
      ))}
      <circle r="3" className={s.packetMint}>
        <animateMotion dur="2.4s" begin="1.2s" repeatCount="indefinite">
          <mpath href="#tz-loop" />
        </animateMotion>
      </circle>
    </svg>
  );
}
