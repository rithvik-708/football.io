import { ScrambleText } from "./ScrambleText";
import styles from "./SectionLabel.module.css";

/** Mono label like `02 — experience`: the number is the section's order on the page. */
export function SectionLabel({ index, label }: { index: string; label: string }) {
  return (
    <p className={styles.label}>
      <span className={styles.index}>{index}</span>
      <span className={styles.rule} aria-hidden />
      <ScrambleText text={label} />
    </p>
  );
}
