import type { Ref } from "react";

/** Goal frame + net (3:1, like a real 7.32m × 2.44m goal). */
export function Goal({ netRef }: { netRef?: Ref<SVGGElement> }) {
  return (
    <svg viewBox="0 0 300 100" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      <defs>
        <pattern id="net" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0H6M0 0V6" stroke="white" strokeOpacity="0.22" strokeWidth="0.5" />
        </pattern>
      </defs>
      <g ref={netRef} style={{ transformOrigin: "150px 40px" }}>
        {/* back of the net, receding */}
        <rect x="14" y="10" width="272" height="90" fill="url(#net)" />
        <path d="M14 10H286M14 10V100M286 10V100" stroke="white" strokeOpacity="0.25" strokeWidth="0.6" fill="none" />
        {/* side netting */}
        <path d="M2 2L14 10V100L2 100Z M298 2L286 10V100L298 100Z" fill="url(#net)" />
        <path d="M2 2L14 10M298 2L286 10" stroke="white" strokeOpacity="0.3" strokeWidth="0.6" />
      </g>
      {/* frame */}
      <path
        d="M2 100V2H298V100"
        fill="none"
        stroke="white"
        strokeWidth="3.2"
        strokeLinejoin="round"
        strokeLinecap="square"
      />
    </svg>
  );
}
