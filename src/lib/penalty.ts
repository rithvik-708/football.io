/**
 * Penalty shoot-out rules. Pure and deterministic given an RNG, so it can be
 * unit-tested independently of the animation layer.
 */

export type Col = 0 | 1 | 2; // left, centre, right (from the shooter's view)
export type Row = 0 | 1; // top, bottom
export type Zone = { col: Col; row: Row };
export type Outcome = "goal" | "save";
export type ShotResult = { shot: Zone; dive: Zone; outcome: Outcome };
export type Rng = () => number;

export const ZONES: readonly Zone[] = [0, 1].flatMap((row) =>
  [0, 1, 2].map((col) => ({ col, row }) as Zone),
);

const COLS = ["left", "centre", "right"] as const;
const ROWS = ["top", "bottom"] as const;

export const zoneLabel = ({ col, row }: Zone) =>
  col === 1 ? `${ROWS[row]} centre` : `${ROWS[row]} ${COLS[col]}`;

/** Keepers commit to a side far more often than they stay central. */
export function keeperDive(rng: Rng = Math.random): Zone {
  const r = rng();
  const col: Col = r < 0.4 ? 0 : r < 0.8 ? 2 : 1;
  const row: Row = rng() < 0.5 ? 0 : 1;
  return { col, row };
}

/**
 * Wrong side → goal. Centre keeper covers both centre zones. Right side and
 * right height → save; right side, wrong height → 50/50 stretch.
 * Overall save rate ≈ 32% against a uniformly random shooter.
 */
export function resolveShot(shot: Zone, dive: Zone, rng: Rng = Math.random): Outcome {
  if (shot.col !== dive.col) return "goal";
  if (shot.col === 1 || shot.row === dive.row) return "save";
  return rng() < 0.5 ? "save" : "goal";
}

export function takeShot(shot: Zone, rng: Rng = Math.random): ShotResult {
  const dive = keeperDive(rng);
  return { shot, dive, outcome: resolveShot(shot, dive, rng) };
}

export function verdict(goals: number, total: number): string {
  const ratio = goals / total;
  if (ratio === 1) return "Perfect. Ice in the veins.";
  if (ratio >= 0.8) return "Clinical finishing.";
  if (ratio >= 0.6) return "Solid from the spot.";
  if (ratio >= 0.4) return "The keeper had your number.";
  return "Back to the training ground.";
}
