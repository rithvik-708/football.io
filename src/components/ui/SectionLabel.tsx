type Props = { index: string; children: string; className?: string };

/** Small "01 — Story" kicker used at the top of each section. */
export function SectionLabel({ index, children, className = "" }: Props) {
  return (
    <p
      className={`flex items-center gap-3 text-[0.7rem] font-medium uppercase tracking-[0.28em] text-muted ${className}`}
    >
      <span className="text-accent tabular-nums">{index}</span>
      <span aria-hidden className="h-px w-8 bg-line" />
      <span>{children}</span>
    </p>
  );
}
