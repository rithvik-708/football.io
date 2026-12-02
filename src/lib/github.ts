"use client";

import { profile } from "./content";

export type Repo = {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  fork: boolean;
};

export type GithubErrorKind = "rate-limit" | "not-found" | "network" | "http";

export class GithubError extends Error {
  constructor(
    public kind: GithubErrorKind,
    message: string,
    public resetAt?: Date,
  ) {
    super(message);
  }
}

export type GithubState =
  | { status: "idle" | "loading" }
  | { status: "ready"; repos: Repo[]; cached: boolean }
  | { status: "error"; error: GithubError };

const API = `https://api.github.com/users/${profile.github.user}/repos?per_page=100&sort=updated`;
const CACHE_KEY = "gh-repos-v1";
const TTL_MS = 10 * 60 * 1000;

let inflight: Promise<{ repos: Repo[]; cached: boolean }> | null = null;

function readCache(): Repo[] | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { t, repos } = JSON.parse(raw) as { t: number; repos: Repo[] };
    if (Date.now() - t > TTL_MS || !Array.isArray(repos)) return null;
    return repos;
  } catch {
    return null;
  }
}

function writeCache(repos: Repo[]) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), repos }));
  } catch {
    /* storage unavailable or full: caching is best-effort */
  }
}

/** Keep only the fields we use, and coerce anything unexpected to safe values. */
function sanitize(raw: unknown): Repo[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((r): r is Record<string, unknown> => !!r && typeof r === "object")
    .map((r) => ({
      name: String(r.name ?? ""),
      html_url: typeof r.html_url === "string" && r.html_url.startsWith("https://github.com/") ? r.html_url : profile.github.url,
      description: typeof r.description === "string" && r.description.trim() ? r.description : null,
      language: typeof r.language === "string" ? r.language : null,
      stargazers_count: Number(r.stargazers_count) || 0,
      forks_count: Number(r.forks_count) || 0,
      updated_at: typeof r.updated_at === "string" ? r.updated_at : "",
      fork: Boolean(r.fork),
    }))
    .filter((r) => r.name);
}

async function request(): Promise<Repo[]> {
  let res: Response;
  try {
    res = await fetch(API, { headers: { Accept: "application/vnd.github+json" } });
  } catch {
    throw new GithubError("network", "Could not reach api.github.com. Check your connection and try again.");
  }
  if (res.status === 403 || res.status === 429) {
    const reset = Number(res.headers.get("x-ratelimit-reset"));
    const resetAt = reset ? new Date(reset * 1000) : undefined;
    throw new GithubError(
      "rate-limit",
      `GitHub API rate limit reached${resetAt ? `, resets at ${resetAt.toLocaleTimeString()}` : ""}.`,
      resetAt,
    );
  }
  if (res.status === 404) throw new GithubError("not-found", `GitHub user "${profile.github.user}" was not found.`);
  if (!res.ok) throw new GithubError("http", `GitHub responded with HTTP ${res.status}.`);
  return sanitize(await res.json());
}

/** Shared, cached fetch. Concurrent callers get the same promise. */
export function loadRepos(force = false): Promise<{ repos: Repo[]; cached: boolean }> {
  if (!force) {
    const cached = readCache();
    if (cached) return Promise.resolve({ repos: cached, cached: true });
    if (inflight) return inflight;
  }
  inflight = request()
    .then((repos) => {
      writeCache(repos);
      return { repos, cached: false };
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

export type RepoStats = {
  total: number;
  original: number;
  forks: number;
  stars: number;
  forkCount: number;
  languages: { name: string; count: number }[];
};

export function computeStats(repos: Repo[]): RepoStats {
  const own = repos.filter((r) => !r.fork);
  const langs = new Map<string, number>();
  for (const r of own) if (r.language) langs.set(r.language, (langs.get(r.language) ?? 0) + 1);
  return {
    total: repos.length,
    original: own.length,
    forks: repos.length - own.length,
    stars: repos.reduce((s, r) => s + r.stargazers_count, 0),
    forkCount: repos.reduce((s, r) => s + r.forks_count, 0),
    languages: [...langs.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
  };
}

export function findRepo(repos: Repo[], candidates: readonly string[]): Repo | undefined {
  for (const c of candidates) {
    const hit = repos.find((r) => r.name.toLowerCase() === c.toLowerCase());
    if (hit) return hit;
  }
  return undefined;
}

/** Fuzzy lookup for the terminal's `open` command. */
export function searchRepo(repos: Repo[], query: string): Repo | undefined {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const q = norm(query);
  if (!q) return undefined;
  return (
    repos.find((r) => r.name.toLowerCase() === query.toLowerCase()) ??
    repos.find((r) => norm(r.name) === q) ??
    repos.find((r) => !r.fork && norm(r.name).startsWith(q)) ??
    repos.find((r) => norm(r.name).includes(q))
  );
}

export function relativeTime(iso: string): string {
  const t = Date.parse(iso);
  if (!t) return "unknown";
  const s = Math.max(0, (Date.now() - t) / 1000);
  const units: [number, string][] = [
    [31536000, "y"],
    [2592000, "mo"],
    [86400, "d"],
    [3600, "h"],
    [60, "m"],
  ];
  for (const [secs, label] of units) if (s >= secs) return `${Math.floor(s / secs)}${label} ago`;
  return "just now";
}
