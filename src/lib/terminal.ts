"use client";

import { education, experience, profile, projects as featured, research, skillCategories, skills } from "./content";
import { computeStats, findRepo, relativeTime, searchRepo, type Repo } from "./github";
import { fetchRepos } from "@/hooks/useGithubRepos";

/** Output is data, rendered as React elements, so repository text never becomes HTML. */
export type Seg = string | { text: string; href: string } | { text: string; tone: Tone };
export type Tone = "accent" | "blue" | "muted" | "ok" | "warn" | "err" | "bold";
export type Line = { segs: Seg[]; tone?: Tone };

export type Ctx = {
  clear: () => void;
  openUrl: (url: string) => boolean;
};

type Command = {
  name: string;
  usage?: string;
  help: string;
  run: (args: string[], ctx: Ctx) => Line[] | Promise<Line[]>;
};

const L = (...segs: Seg[]): Line => ({ segs });
const T = (tone: Tone, ...segs: Seg[]): Line => ({ segs, tone });
const c = (tone: Tone, text: string): Seg => ({ text, tone });
const link = (text: string, href: string): Seg => ({ text, href });
const blank: Line = { segs: [""] };
const pad = (s: string, n: number) => (s.length >= n ? s.slice(0, n - 1) + "…" : s.padEnd(n));

async function getRepos(): Promise<{ repos: Repo[] } | { error: Line[] }> {
  const s = await fetchRepos();
  if (s.status === "ready") return { repos: s.repos };
  if (s.status === "error") {
    return {
      error: [
        T("err", `[ERR] ${s.error.message}`),
        L(c("muted", "You can still browse everything at "), link(profile.github.url, profile.github.url)),
      ],
    };
  }
  return { error: [T("warn", "[WARN] GitHub data is not available yet. Try again in a moment.")] };
}

function parseFlags(args: string[]) {
  const flags: Record<string, string | true> = {};
  const rest: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = args[i + 1];
      if (next && !next.startsWith("--")) {
        flags[key] = next;
        i++;
      } else flags[key] = true;
    } else rest.push(a);
  }
  return { flags, rest };
}

const commands: Command[] = [
  {
    name: "help",
    help: "List available commands",
    run: () => [
      T("bold", "Available commands"),
      blank,
      ...commands.map((cmd) => L(c("accent", pad(cmd.usage ?? cmd.name, 30)), c("muted", cmd.help))),
      blank,
      L(c("muted", "Tips: ↑/↓ for history, Tab to autocomplete, any key skips the typing.")),
    ],
  },
  {
    name: "whoami",
    help: "Who I am, in four lines",
    run: () => [
      T("bold", profile.name),
      L("Machine Learning Engineer"),
      L(education.short),
      L(c("muted", "Focus: "), profile.focus.join(", ")),
    ],
  },
  {
    name: "projects",
    usage: "projects [--github]",
    help: "My top projects (--github for every repo)",
    run: async (args) => {
      const { flags } = parseFlags(args);
      const listAll = flags.github || flags.all || flags.sort || flags.lang;
      if (!listAll) {
        // Featured projects come from content.ts; the live API only supplies links/stars.
        const s = await fetchRepos();
        const repos = s.status === "ready" ? s.repos : [];
        const out: Line[] = [T("bold", "Top projects"), blank];
        featured.forEach((p) => {
          const repo = findRepo(repos, p.repoCandidates);
          out.push(
            L(
              c("muted", `${p.code}  `),
              repo ? link(p.name, repo.html_url) : c("accent", p.name),
              c("muted", `  ${p.title}`),
              ...(repo ? [c("muted", ` · ★ ${repo.stargazers_count}`)] : []),
            ),
          );
          out.push(L(c("muted", "      "), p.positioning));
          out.push(L(c("muted", "      stack: "), c("blue", p.stack.join(", "))));
          out.push(blank);
        });
        out.push(L(c("muted", "Run "), c("accent", "projects --github"), c("muted", " for every public repo, or "), c("accent", "open <name>"), c("muted", ".")));
        return out;
      }
      const out: Line[] = [T("muted", "Fetching repositories from GitHub...")];
      const r = await getRepos();
      if ("error" in r) return [...out, ...r.error];
      let list = flags.all ? r.repos : r.repos.filter((x) => !x.fork);
      if (typeof flags.lang === "string") {
        const lang = flags.lang.toLowerCase();
        list = list.filter((x) => (x.language ?? "").toLowerCase() === lang);
      }
      const sort = typeof flags.sort === "string" ? flags.sort : "updated";
      if (sort === "stars") list = [...list].sort((a, b) => b.stargazers_count - a.stargazers_count);
      else if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
      if (!list.length) return [...out, T("warn", "No repositories match that filter.")];
      out.push(blank);
      list.forEach((repo, i) => {
        out.push(
          L(
            c("muted", `[${String(i + 1).padStart(2, "0")}] `),
            link(repo.name, repo.html_url),
            c("muted", `  ${repo.language ?? "—"} · ★ ${repo.stargazers_count} · ⑂ ${repo.forks_count} · ${relativeTime(repo.updated_at)}`),
          ),
        );
        out.push(L(c("muted", "     "), repo.description ?? c("muted", "no description")));
      });
      out.push(blank);
      const hidden = r.repos.length - list.length;
      out.push(
        T(
          "ok",
          `${list.length} repositories loaded successfully${hidden > 0 && !flags.all ? ` (${hidden} forks or filtered hidden; use --all)` : ""}.`,
        ),
      );
      return out;
    },
  },
  {
    name: "github",
    help: "My GitHub profile",
    run: () => [L(c("muted", "GitHub  "), link(`github.com/${profile.github.user}`, profile.github.url))],
  },
  {
    name: "skills",
    help: "Technical skills by category",
    run: () =>
      skillCategories.flatMap((cat) => [
        L(c("accent", pad(cat.label, 22)), skills.filter((s) => s.cat === cat.id).map((s) => s.name).join(", ")),
      ]),
  },
  {
    name: "experience",
    help: "Professional experience",
    run: () =>
      experience.flatMap((e) => [
        L(c("bold", `${e.role} · ${e.org}`)),
        L(c("muted", `${e.start} – ${e.end} · ${e.location}`)),
        ...e.points.map((p) => L(c("accent", "  › "), p)),
        blank,
      ]),
  },
  {
    name: "research",
    help: "What I'm currently exploring",
    run: () => [
      ...research.map((r) => L(c("accent", `${r.code}  `), r.title)),
      blank,
      T("muted", "Current interests, not published research."),
    ],
  },
  {
    name: "contact",
    help: "Email, GitHub, LinkedIn",
    run: () => [
      L(c("muted", "email     "), link(profile.email, `mailto:${profile.email}`)),
      L(c("muted", "github    "), link(`github.com/${profile.github.user}`, profile.github.url)),
      L(c("muted", "linkedin  "), link(`in/${profile.linkedin.user}`, profile.linkedin.url)),
      L(c("muted", "based at  "), profile.location),
    ],
  },
  {
    name: "neofetch",
    help: "System information",
    run: async () => {
      const s = await fetchRepos();
      const repoLine = s.status === "ready" ? `${computeStats(s.repos).original} public (live)` : "GitHub API unavailable";
      const art = ["       .---.      ", "      /     \\     ", "     |  AI   |    ", "      \\     /     ", "       '---'      ", "                  ", "                  ", "                  "];
      const info: Seg[][] = [
        [c("accent", "rithvik"), c("muted", "@"), c("accent", "iith")],
        [c("muted", "----------------")],
        [c("blue", "OS: "), "Engineering Science"],
        [c("blue", "Kernel: "), "Mathematics & Computing"],
        [c("blue", "Focus: "), "AI Systems"],
        [c("blue", "Languages: "), "C++, Python, TS, Rust"],
        [c("blue", "Repos: "), repoLine],
        [c("blue", "Institution: "), education.short],
      ];
      return art.map((a, i) => L(c("accent", a), ...info[i]));
    },
  },
  {
    name: "open",
    usage: "open <repository>",
    help: "Open a repository on GitHub",
    run: async (args, ctx) => {
      const q = args.join(" ").trim();
      if (!q) return [T("warn", "Usage: open <repository-name>   e.g. open turbo.cpp")];
      const r = await getRepos();
      if ("error" in r) return r.error;
      const repo = searchRepo(r.repos, q);
      if (!repo) return [T("err", `No repository matching "${q}". Try "projects" to list them.`)];
      const opened = ctx.openUrl(repo.html_url);
      return [
        T("ok", opened ? `Opening ${repo.name}...` : `Found ${repo.name}. Your browser blocked the new tab, use the link:`),
        L(link(repo.html_url, repo.html_url)),
      ];
    },
  },
  {
    name: "stats",
    help: "Live GitHub statistics",
    run: async () => {
      const r = await getRepos();
      if ("error" in r) return r.error;
      const s = computeStats(r.repos);
      const max = s.languages[0]?.count ?? 1;
      return [
        T("bold", "GitHub statistics (live, public data)"),
        blank,
        L(c("muted", pad("Public repositories", 22)), `${s.total}`, c("muted", ` (${s.original} original, ${s.forks} forks)`)),
        L(c("muted", pad("Total stars", 22)), `${s.stars}`),
        L(c("muted", pad("Total forks", 22)), `${s.forkCount}`),
        blank,
        T("muted", "Top languages (original repos)"),
        ...s.languages.slice(0, 6).map((l) =>
          L(c("blue", pad(l.name, 14)), c("accent", "█".repeat(Math.max(1, Math.round((l.count / max) * 18))) + " "), `${l.count}`),
        ),
      ];
    },
  },
  {
    name: "clear",
    help: "Clear the screen",
    run: (_a, ctx) => {
      ctx.clear();
      return [];
    },
  },
];

export const commandNames = commands.map((x) => x.name);

export async function execute(input: string, ctx: Ctx): Promise<Line[]> {
  const parts = input.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return [];
  const [name, ...args] = parts;
  const cmd = commands.find((x) => x.name === name.toLowerCase());
  if (!cmd) {
    if (name.toLowerCase() === "sudo") return [T("warn", "Nice try. This system runs on curiosity, not root.")];
    return [T("err", `command not found: ${name}`), T("muted", 'Type "help" to see what is available.')];
  }
  try {
    return await cmd.run(args, ctx);
  } catch {
    return [T("err", "Something went wrong running that command.")];
  }
}

/** Tab completion: command names, then repo names for `open`. */
export function complete(input: string, repos: Repo[] | null): string {
  const m = input.match(/^(\s*)(\S*)(\s+)?(.*)$/);
  if (!m) return input;
  const [, , first, space, rest] = m;
  if (!space) {
    const hits = commandNames.filter((n) => n.startsWith(first.toLowerCase()));
    return hits.length === 1 ? hits[0] + " " : hits.length > 1 ? commonPrefix(hits) : input;
  }
  if (first === "open" && repos) {
    const hits = repos.map((r) => r.name).filter((n) => n.toLowerCase().startsWith(rest.toLowerCase()));
    if (hits.length === 1) return `open ${hits[0]}`;
    if (hits.length > 1) return `open ${commonPrefix(hits)}`;
  }
  return input;
}

function commonPrefix(list: string[]): string {
  let p = list[0];
  for (const s of list) while (!s.toLowerCase().startsWith(p.toLowerCase())) p = p.slice(0, -1);
  return p;
}

export function lineText(line: Line): string {
  return line.segs.map((s) => (typeof s === "string" ? s : s.text)).join("");
}
