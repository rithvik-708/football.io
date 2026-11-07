type Props = { text: string; className?: string; repeat?: number };

/** Infinite CSS marquee (two identical halves translate by -50%). */
export function Marquee({ text, className = "", repeat = 4 }: Props) {
  const half = Array.from({ length: repeat }, () => text).join("");
  return (
    <div className={`overflow-hidden whitespace-nowrap ${className}`} aria-hidden>
      <div className="animate-marquee inline-flex">
        <span className="pr-[0.3em]">{half}</span>
        <span className="pr-[0.3em]">{half}</span>
      </div>
    </div>
  );
}
