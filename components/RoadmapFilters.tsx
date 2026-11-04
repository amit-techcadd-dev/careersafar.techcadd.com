"use client";

import { useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Bookmark, ChevronDown, Search, SearchX } from "lucide-react";
import type { RoadmapSummary } from "@/lib/roadmaps";
import { useBookmarks } from "@/lib/storage";
import { RoadmapCard } from "./RoadmapCard";

const SORTS = {
  popular: { label: "Most Popular", fn: (a: RoadmapSummary, b: RoadmapSummary) => a.rank - b.rank },
  salary: { label: "Highest Salary", fn: (a: RoadmapSummary, b: RoadmapSummary) => b.salaryMax - a.salaryMax || a.rank - b.rank },
  demand: { label: "Highest Demand", fn: (a: RoadmapSummary, b: RoadmapSummary) => b.demand.score - a.demand.score || a.rank - b.rank },
  airisk: { label: "Lowest AI Risk", fn: (a: RoadmapSummary, b: RoadmapSummary) => a.aiRisk.score - b.aiRisk.score || a.rank - b.rank },
  az: { label: "A–Z", fn: (a: RoadmapSummary, b: RoadmapSummary) => a.title.localeCompare(b.title) },
} as const;

const TYPES = { all: "All types", career: "Careers", degree: "Degrees" } as const;

function pick<T extends object>(options: T, value: string | null, fallback: keyof T): keyof T {
  return value !== null && Object.hasOwn(options, value) ? (value as keyof T) : fallback;
}

// Next syncs useSearchParams with history.replaceState, so filtering needs no server round-trip.
const setUrl = (url: string) => window.history.replaceState(null, "", url);

const selectClass =
  "h-12 w-full appearance-none rounded-xl border border-line bg-surface pl-4 pr-10 text-sm shadow-card focus:border-primary";

export function RoadmapFilters({ roadmaps }: { roadmaps: RoadmapSummary[] }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const { saved } = useBookmarks();

  const [q, setQ] = useState(() => params.get("q") ?? "");
  const type = pick(TYPES, params.get("type"), "all");
  const sort = pick(SORTS, params.get("sort"), "popular");
  const savedOnly = params.get("saved") === "1";

  function update(key: string, value: string, defaultValue: string) {
    const next = new URLSearchParams(params.toString());
    if (value === defaultValue) next.delete(key);
    else next.set(key, value);
    const qs = next.toString();
    setUrl(qs ? `${pathname}?${qs}` : pathname);
  }

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    return roadmaps
      .filter((r) => type === "all" || r.type === type)
      .filter((r) => !savedOnly || saved.includes(r.slug))
      .filter((r) => terms.every((t) => r.search.includes(t)))
      .sort(SORTS[sort].fn);
  }, [roadmaps, q, type, sort, savedOnly, saved]);

  return (
    <>
      <div className="mt-6 grid gap-3 md:grid-cols-[2fr_1fr_1fr]">
        <label className="relative block">
          <span className="sr-only">Search careers</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              update("q", e.target.value.trim(), "");
            }}
            placeholder="Search careers, degrees or skills…"
            className="h-12 w-full rounded-xl border border-line bg-surface pl-10 pr-4 text-sm shadow-card placeholder:text-muted focus:border-primary"
          />
        </label>
        <label className="relative block">
          <span className="sr-only">Filter by type</span>
          <select value={type} onChange={(e) => update("type", e.target.value, "all")} className={selectClass}>
            {Object.entries(TYPES).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
        </label>
        <label className="relative block">
          <span className="sr-only">Sort roadmaps</span>
          <select value={sort} onChange={(e) => update("sort", e.target.value, "popular")} className={selectClass}>
            {Object.entries(SORTS).map(([k, s]) => (
              <option key={k} value={k}>
                Sort — {s.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
        </label>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-sm text-muted" aria-live="polite">
          {results.length} {results.length === 1 ? "roadmap" : "roadmaps"}
        </p>
        <button
          type="button"
          aria-pressed={savedOnly}
          onClick={() => update("saved", savedOnly ? "0" : "1", "0")}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
            savedOnly ? "border-primary bg-primary-soft text-primary-ink" : "border-line bg-surface text-muted hover:text-ink"
          }`}
        >
          <Bookmark className="size-3.5" fill={savedOnly ? "currentColor" : "none"} aria-hidden />
          Saved only{saved.length > 0 && ` (${saved.length})`}
        </button>
      </div>

      {results.length > 0 ? (
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {results.map((r) => (
            <RoadmapCard key={r.slug} r={r} />
          ))}
        </div>
      ) : (
        <div className="mt-3 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line bg-surface px-6 py-16 text-center">
          <SearchX className="size-8 text-muted" aria-hidden />
          <p className="font-semibold">No roadmaps match</p>
          <p className="text-sm text-muted">
            {savedOnly && saved.length === 0 ? "You haven't saved any roadmaps yet." : "Try a different search or filter."}
          </p>
          <button
            type="button"
            onClick={() => {
              setQ("");
              setUrl(pathname);
            }}
            className="rounded-xl bg-primary-soft px-4 py-2 text-sm font-semibold text-primary-ink hover:bg-primary-soft-hover"
          >
            Clear filters
          </button>
        </div>
      )}
    </>
  );
}
