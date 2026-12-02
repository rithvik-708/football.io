import { lineText, type Line } from "@/lib/terminal";

export type Shown = { line: Line; n: number; total: number; id: number };

let uid = 0;

/**
 * Framework-free typewriter for terminal output. It reveals queued lines a
 * few characters per animation frame (faster when a lot is queued) and
 * publishes immutable snapshots to a single subscriber.
 */
export class Typewriter {
  private lines: Shown[] = [];
  private pending: Shown[] = [];
  private waiters: (() => void)[] = [];
  private raf = 0;
  private listener: ((lines: Shown[]) => void) | null = null;
  running = false;
  private instant = false;
  private reduced = false;

  setReducedMotion(on: boolean) {
    this.reduced = on;
  }

  subscribe(fn: (lines: Shown[]) => void) {
    this.listener = fn;
    return () => {
      if (this.listener === fn) this.listener = null;
    };
  }

  print(ls: Line[]): Promise<void> {
    return new Promise((resolve) => {
      if (!ls.length) return resolve();
      this.pending.push(...ls.map((line) => ({ line, n: 0, total: Math.max(1, lineText(line).length), id: uid++ })));
      this.waiters.push(resolve);
      if (!this.running) {
        this.running = true;
        this.raf = requestAnimationFrame(this.step);
      }
    });
  }

  /** Finish whatever is animating on the next frame. */
  skip() {
    if (this.running) this.instant = true;
  }

  clear() {
    this.pending = [];
    this.lines = [];
    this.emit();
  }

  /** Stop the loop and drop queued output (used on unmount). */
  reset() {
    cancelAnimationFrame(this.raf);
    this.running = false;
    this.instant = false;
    this.pending = [];
    this.waiters = [];
    this.lines = [];
  }

  private emit() {
    this.listener?.(this.lines.map((l) => ({ ...l })));
  }

  private tail() {
    return this.lines[this.lines.length - 1];
  }

  private step = () => {
    if (this.instant || this.reduced) {
      for (const l of this.lines) l.n = l.total;
      this.lines.push(...this.pending.splice(0).map((l) => ({ ...l, n: l.total })));
    } else {
      const t0 = this.tail();
      const remaining = this.pending.reduce((s, l) => s + l.total, 0) + (t0 ? t0.total - t0.n : 0);
      let budget = Math.max(2, Math.ceil(remaining / 70));
      while (budget > 0) {
        let t = this.tail();
        if (!t || t.n >= t.total) {
          const next = this.pending.shift();
          if (!next) break;
          this.lines.push(next);
          t = next;
        }
        const add = Math.min(budget, t.total - t.n);
        t.n += add;
        budget -= add;
      }
    }
    this.emit();
    const t = this.tail();
    if (this.pending.length || (t && t.n < t.total)) {
      this.raf = requestAnimationFrame(this.step);
    } else {
      this.running = false;
      this.instant = false;
      this.waiters.splice(0).forEach((w) => w());
    }
  };
}
