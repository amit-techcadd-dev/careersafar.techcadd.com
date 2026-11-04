"use client";

import { useCallback, useSyncExternalStore } from "react";

// localStorage can throw (private mode, blocked storage), so every access is guarded.
function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage unavailable; the value just won't persist.
  }
  window.dispatchEvent(new StorageEvent("storage", { key }));
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

/** A string persisted in localStorage, shared across components and tabs. */
export function useStoredString(key: string, fallback: string): [string, (v: string) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => read(key) ?? fallback,
    () => fallback,
  );
  const set = useCallback((v: string) => write(key, v), [key]);
  return [value, set];
}

const BOOKMARKS = "techcadd:bookmarks";

export function useBookmarks() {
  const [raw, setRaw] = useStoredString(BOOKMARKS, "[]");
  let saved: string[] = [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) saved = parsed.filter((x) => typeof x === "string");
  } catch {
    // Corrupt value; treat as empty.
  }
  const toggle = (slug: string) => {
    const next = saved.includes(slug) ? saved.filter((s) => s !== slug) : [...saved, slug];
    setRaw(JSON.stringify(next));
  };
  return { saved, isSaved: (slug: string) => saved.includes(slug), toggle };
}
