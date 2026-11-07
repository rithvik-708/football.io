/** Flat match-ball glyph used by the penalty game. */
export function BallSprite() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden>
      <circle cx="20" cy="20" r="19" fill="#f4f4f4" />
      <path d="M20 12.5l7 5.1-2.7 8.2h-8.6L13 17.6z" fill="#0d0d0d" />
      <path
        d="M20 1v11.5M27 17.6l10.6-3.6M24.3 25.8l6.6 9M15.7 25.8l-6.6 9M13 17.6L2.4 14"
        stroke="#0d0d0d"
        strokeWidth="1.2"
      />
      <path d="M14 2.2l6 1.8 6-1.8M36.2 9.5l1.6 6.5M33.8 31l-5 4.6M11.2 35.6l-5-4.6M2.2 16l1.6-6.5" stroke="#0d0d0d" strokeWidth="1.2" fill="none" />
      <circle cx="20" cy="20" r="19" fill="none" stroke="#c7ff00" strokeWidth="1" strokeOpacity="0.6" />
    </svg>
  );
}
