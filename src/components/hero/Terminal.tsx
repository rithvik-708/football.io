"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { complete, execute, lineText, type Line, type Seg, type Tone } from "@/lib/terminal";
import { fetchRepos, getGithubState } from "@/hooks/useGithubRepos";
import { Typewriter, type Shown } from "./typewriter";
import styles from "./Terminal.module.css";

const PROMPT = "root@rithvik:~$";
const QUICK = ["help", "whoami", "projects", "stats", "neofetch", "research"];

const cmdLine = (cmd: string): Line => ({ segs: [{ text: PROMPT, tone: "accent" }, " ", cmd] });

const toneClass: Record<Tone, string> = {
  accent: styles.accent,
  blue: styles.blue,
  muted: styles.muted,
  ok: styles.ok,
  warn: styles.warn,
  err: styles.err,
  bold: styles.bold,
};

/** Render a line's segments, truncated to `limit` characters for the typewriter. */
function renderSegs(segs: Seg[], limit: number) {
  let left = limit;
  const out: ReactNode[] = [];
  segs.forEach((s, i) => {
    if (left <= 0) return;
    const text = typeof s === "string" ? s : s.text;
    const part = text.slice(0, left);
    left -= part.length;
    if (typeof s === "string") out.push(part);
    else if ("href" in s)
      out.push(
        <a key={i} href={s.href} className={styles.link} {...(s.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {part}
        </a>,
      );
    else
      out.push(
        <span key={i} className={toneClass[s.tone]}>
          {part}
        </span>,
      );
  });
  return out;
}

export function Terminal() {
  const [tw] = useState(() => new Typewriter());
  const [lines, setLines] = useState<Shown[]>([]);
  const [input, setInput] = useState("");
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [announce, setAnnounce] = useState("");
  const history = useRef<string[]>([]);
  const hIndex = useRef(-1);
  const outRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const print = useCallback((ls: Line[]) => tw.print(ls), [tw]);
  const clear = useCallback(() => tw.clear(), [tw]);

  // Keep the newest output in view without scrolling the page.
  useEffect(() => {
    const el = outRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, ready]);

  // Boot sequence. The GitHub line reports the real fetch result.
  useEffect(() => {
    const unsubscribe = tw.subscribe(setLines);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    tw.setReducedMotion(reduced);
    let alive = true;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
    const ok = (t: string): Line => ({ segs: [{ text: "[OK] ", tone: "ok" }, t] });
    (async () => {
      await wait(300);
      if (!alive) return;
      await print([{ segs: [{ text: "$ ", tone: "accent" }, "initializing rithvik.system..."] }, { segs: [""] }]);
      await print([ok("Loading machine learning modules")]);
      await wait(150);
      await print([ok("Initializing AI infrastructure")]);
      const gh = await fetchRepos();
      if (!alive) return;
      if (gh.status === "ready") {
        const n = gh.repos.filter((r) => !r.fork).length;
        await print([{ segs: [{ text: "[OK] ", tone: "ok" }, "Connecting to GitHub API ", { text: `(${n} original public repos)`, tone: "muted" }] }]);
      } else {
        const reason = gh.status === "error" ? gh.error.message : "unavailable";
        await print([{ segs: [{ text: "[WARN] ", tone: "warn" }, "Connecting to GitHub API ", { text: `(${reason})`, tone: "muted" }] }]);
      }
      await wait(120);
      await print([ok("Loading engineering projects")]);
      await wait(120);
      await print([
        ok("System ready"),
        { segs: [""] },
        { segs: [{ text: "Type ", tone: "muted" }, { text: "help", tone: "accent" }, { text: " or tap a command below.", tone: "muted" }] },
      ]);
      if (alive) setReady(true);
    })();
    return () => {
      alive = false;
      unsubscribe();
      tw.reset();
    };
  }, [print, tw]);

  const run = useCallback(
    async (raw: string) => {
      const cmd = raw.trim();
      setInput("");
      hIndex.current = -1;
      if (cmd && history.current[history.current.length - 1] !== cmd) history.current.push(cmd);
      setBusy(true);
      await print([cmdLine(cmd)]);
      const out = await execute(cmd, {
        clear,
        openUrl: (url) => {
          const w = window.open(url, "_blank");
          if (w) w.opener = null;
          return !!w;
        },
      });
      await print(out);
      setAnnounce(out.map(lineText).join(". ").slice(0, 600));
      setBusy(false);
    },
    [print, clear],
  );

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    tw.skip(); // any key skips the typing
    if (e.key === "Enter") {
      e.preventDefault();
      if (!busy) void run(input);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const h = history.current;
      if (!h.length) return;
      hIndex.current = hIndex.current < 0 ? h.length - 1 : Math.max(0, hIndex.current - 1);
      setInput(h[hIndex.current]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const h = history.current;
      if (hIndex.current < 0) return;
      hIndex.current += 1;
      if (hIndex.current >= h.length) {
        hIndex.current = -1;
        setInput("");
      } else setInput(h[hIndex.current]);
    } else if (e.key === "Tab") {
      if (!input) return; // nothing to complete: let Tab move focus as usual
      e.preventDefault();
      const gh = getGithubState();
      setInput(complete(input, gh.status === "ready" ? gh.repos : null));
    } else if (e.key.toLowerCase() === "l" && e.ctrlKey) {
      e.preventDefault();
      clear();
    }
  };

  return (
    <div className={styles.term}>
      <div className={styles.bar}>
        <span className={styles.lights} aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <span className={styles.title}>rithvik.system — zsh</span>
        <span className={styles.live} aria-hidden>
          ● live
        </span>
      </div>

      <div
        ref={outRef}
        className={styles.out}
        data-cursor="text"
        onClick={(e) => {
          tw.skip();
          if (!(e.target as HTMLElement).closest("a") && !window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true });
        }}
      >
        {lines.map((l) => (
          <p key={l.id} className={`${styles.line} ${l.line.tone ? toneClass[l.line.tone] : ""}`}>
            {renderSegs(l.line.segs, l.n)}
            {lineText(l.line) === "" && " "}
          </p>
        ))}

        {ready ? (
          <div className={styles.prompt}>
            <label htmlFor="term-input" className={styles.ps1}>
              {PROMPT}
              <span className="sr-only"> terminal command</span>
            </label>
            <span className={styles.field}>
              <input
                ref={inputRef}
                id="term-input"
                className={styles.input}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKey}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="send"
                aria-describedby="term-hint"
              />
              <span className={styles.echo} aria-hidden>
                <span className={styles.ghost}>{input}</span>
                <span className={styles.caret} />
              </span>
            </span>
          </div>
        ) : (
          <span className={styles.caret} aria-hidden />
        )}
      </div>

      <div className={styles.chips} role="group" aria-label="Quick commands">
        {QUICK.map((q) => (
          <button key={q} type="button" className={styles.chip} disabled={!ready || busy} onClick={() => void run(q)}>
            <span aria-hidden>›</span> {q}
          </button>
        ))}
      </div>
      <p id="term-hint" className="sr-only">
        Type a command and press Enter. Try help, projects, stats, or open followed by a repository name. Up and down arrows recall history, Tab autocompletes.
      </p>
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
