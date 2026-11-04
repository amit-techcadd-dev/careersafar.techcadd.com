"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Search, SearchX } from "lucide-react";
import type { SearchItem } from "@/lib/roadmaps";

const noSubscribe = () => () => {};

export function SearchDialog({ items }: { items: SearchItem[] }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  // The server snapshot is false so the first client render matches the server HTML.
  const isMac = useSyncExternalStore(
    noSubscribe,
    () => /mac/i.test(navigator.platform),
    () => false,
  );

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return items.slice(0, 8);
    const terms = query.split(/\s+/);
    const hits = items.filter((r) => terms.every((t) => r.search.includes(t)));
    // Title matches first, because skill text is shared across many roadmaps.
    const inTitle = (r: SearchItem) => r.title.toLowerCase().includes(query);
    return [...hits.filter(inTitle), ...hits.filter((r) => !inTitle(r))];
  }, [items, q]);

  function open() {
    setQ("");
    setActive(0);
    if (!dialog.current?.open) dialog.current?.showModal();
  }

  function go(item: SearchItem | undefined) {
    if (!item) return;
    dialog.current?.close();
    router.push(`/roadmaps/${item.slug}`);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function onInputKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!results.length) return;
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((a) => (a + step + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[active]);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label="Search roadmaps"
        aria-keyshortcuts="Control+K Meta+K"
        className="grid size-9 place-items-center rounded-md text-white/75 transition-colors hover:bg-white/10 hover:text-white sm:flex sm:h-9 sm:w-60 sm:items-center sm:gap-2 sm:border sm:border-white/15 sm:bg-white/5 sm:px-3 sm:text-sm"
      >
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="hidden flex-1 text-left sm:block">Search roadmaps…</span>
        <kbd className="hidden rounded border border-white/20 px-1.5 font-sans text-[11px] text-white/60 sm:block">
          {isMac ? "⌘K" : "Ctrl K"}
        </kbd>
      </button>

      <dialog
        ref={dialog}
        aria-label="Search roadmaps"
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        className="mx-auto mt-[10vh] w-[calc(100vw-2rem)] max-w-xl overflow-hidden rounded-lg border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-navy/60"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-4 shrink-0 text-muted" aria-hidden />
          <input
            type="text"
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKey}
            placeholder="Search careers, degrees or skills…"
            role="combobox"
            aria-label="Search roadmaps"
            aria-expanded
            aria-controls="search-results"
            aria-activedescendant={results[active] ? `search-${results[active].slug}` : undefined}
            className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted"
          />
        </div>
        {results.length > 0 ? (
          <ul ref={list} id="search-results" role="listbox" aria-label="Results" className="max-h-[50vh] overflow-y-auto p-2">
            {results.map((r, i) => (
              <li
                key={r.slug}
                id={`search-${r.slug}`}
                role="option"
                aria-selected={i === active}
                onClick={() => go(r)}
                onMouseMove={() => setActive(i)}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2 ${
                  i === active ? "bg-primary-soft" : ""
                }`}
              >
                <span className="min-w-0">
                  <span className={`block truncate text-sm font-semibold ${i === active ? "text-primary-ink" : ""}`}>{r.title}</span>
                  <span className="block text-xs text-muted">
                    {r.type === "degree" ? "Degree" : "Career"} · {r.avgSalary}
                  </span>
                </span>
                {i === active && <CornerDownLeft className="size-3.5 shrink-0 text-primary-ink" aria-hidden />}
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center" role="status">
            <SearchX className="size-6 text-muted" aria-hidden />
            <p className="text-sm text-muted">No roadmaps match “{q.trim()}”.</p>
          </div>
        )}
      </dialog>
    </>
  );
}
