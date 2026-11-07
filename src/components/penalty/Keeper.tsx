import type { Ref } from "react";

/** Minimal keeper silhouette with lime gloves. Transform origin: feet. */
export function Keeper({ ref }: { ref?: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      className="absolute bottom-0 left-1/2 h-[78%] w-[16%] -translate-x-1/2"
      style={{ transformOrigin: "50% 100%" }}
      aria-hidden
    >
      <svg viewBox="0 0 60 100" className="h-full w-full overflow-visible">
        {/* arms */}
        <path d="M14 34L4 14M46 34L56 14" stroke="#2a2a2a" strokeWidth="7" strokeLinecap="round" />
        <circle cx="4" cy="12" r="5.5" fill="#c7ff00" />
        <circle cx="56" cy="12" r="5.5" fill="#c7ff00" />
        {/* legs */}
        <path d="M24 66L19 97M36 66L41 97" stroke="#1d1d1d" strokeWidth="8" strokeLinecap="round" />
        {/* torso */}
        <rect x="13" y="28" width="34" height="42" rx="9" fill="#333" />
        <path d="M13 44H47" stroke="#c7ff00" strokeWidth="1.5" strokeOpacity="0.8" />
        {/* head */}
        <circle cx="30" cy="17" r="8" fill="#3a3a3a" />
      </svg>
    </div>
  );
}
