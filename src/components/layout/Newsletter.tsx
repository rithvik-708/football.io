"use client";

import { useState, type FormEvent } from "react";

/** UI-only signup. Wire `onSubmit` to a real endpoint when one exists. */
export function Newsletter() {
  const [done, setDone] = useState(false);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setDone(true);
  };

  return (
    <form onSubmit={onSubmit} className="w-full max-w-md">
      <label htmlFor="email" className="text-xs uppercase tracking-[0.25em] text-muted">
        Be first on the pitch
      </label>
      <div className="mt-4 flex items-center border-b border-white/25 focus-within:border-accent">
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Email address"
          disabled={done}
          className="min-h-12 flex-1 bg-transparent text-base text-fg placeholder:text-white/35 focus:outline-none"
        />
        <button
          type="submit"
          disabled={done}
          className="min-h-12 px-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent disabled:text-muted"
        >
          {done ? "Joined" : "Join →"}
        </button>
      </div>
      <p aria-live="polite" className="mt-3 h-5 text-sm text-muted">
        {done ? "You’re on the list. We’ll be in touch." : ""}
      </p>
    </form>
  );
}
