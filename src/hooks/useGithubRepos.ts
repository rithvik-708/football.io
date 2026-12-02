"use client";

import { useEffect, useSyncExternalStore } from "react";
import { GithubError, loadRepos, type GithubState } from "@/lib/github";

/** Module-level store so the terminal, project rows and status chip share one fetch. */
let state: GithubState = { status: "idle" };
const listeners = new Set<() => void>();

function set(next: GithubState) {
  state = next;
  listeners.forEach((l) => l());
}

export function fetchRepos(force = false): Promise<GithubState> {
  if (state.status === "loading" && !force) {
    return new Promise((resolve) => {
      const l = () => {
        if (state.status !== "loading") {
          listeners.delete(l);
          resolve(state);
        }
      };
      listeners.add(l);
    });
  }
  set({ status: "loading" });
  return loadRepos(force).then(
    ({ repos, cached }) => {
      set({ status: "ready", repos, cached });
      return state;
    },
    (err: unknown) => {
      const error = err instanceof GithubError ? err : new GithubError("http", "Unexpected error while loading repositories.");
      set({ status: "error", error });
      return state;
    },
  );
}

export function getGithubState() {
  return state;
}

const serverState: GithubState = { status: "idle" };

export function useGithubRepos(autoload = true): GithubState {
  const snap = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
    () => serverState,
  );
  useEffect(() => {
    if (autoload && state.status === "idle") void fetchRepos();
  }, [autoload]);
  return snap;
}
