import type { ShotResult } from "@/lib/penalty";

type Props = { results: readonly ShotResult[]; total: number };

export function Scoreboard({ results, total }: Props) {
  const goals = results.filter((r) => r.outcome === "goal").length;
  return (
    <div className="flex items-center justify-between gap-6 border-y border-line py-4">
      <p className="text-xs uppercase tracking-[0.25em] text-muted">
        Goals{" "}
        <span className="ml-2 font-display text-2xl tracking-normal text-fg tabular-nums">
          {goals}
          <span className="text-muted"> / {total}</span>
        </span>
      </p>
      <ol className="flex gap-2" aria-label={`${results.length} of ${total} shots taken`}>
        {Array.from({ length: total }, (_, i) => {
          const r = results[i];
          return (
            <li
              key={i}
              aria-label={r ? `Shot ${i + 1}: ${r.outcome}` : `Shot ${i + 1}: not taken`}
              className={`size-3 rounded-full border transition-colors duration-500 ${
                !r ? "border-white/25" : r.outcome === "goal" ? "border-accent bg-accent" : "border-white/60 bg-transparent"
              }`}
            />
          );
        })}
      </ol>
    </div>
  );
}
