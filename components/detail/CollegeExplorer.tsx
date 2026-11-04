"use client";

import { useState } from "react";
import { ChevronDown, MapPin } from "lucide-react";
import type { College, Colleges } from "@/lib/types";
import { COLLEGE_TYPES, DEFAULT_STATE } from "@/lib/colleges";
import { useStoredString } from "@/lib/storage";

export function CollegeExplorer({ colleges }: { colleges: Colleges }) {
  const [state, setState] = useStoredString("techcadd:state", DEFAULT_STATE);
  const [type, setType] = useState<string>("All");
  const stateList = colleges.byState.find((s) => s.state === state) ?? colleges.byState[0];
  const keep = (c: College) => type === "All" || c.type === type;

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block sm:w-64">
          <span className="sr-only">Your state</span>
          <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <select
            value={stateList.state}
            onChange={(e) => setState(e.target.value)}
            className="h-10 w-full appearance-none rounded-lg border border-line bg-surface pl-9 pr-9 text-sm focus:border-primary"
          >
            {colleges.byState.map((s) => (
              <option key={s.state}>{s.state}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
        </label>
        <div role="group" aria-label="College type" className="flex flex-wrap gap-1.5">
          {["All", ...COLLEGE_TYPES].map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={type === t}
              onClick={() => setType(t)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                type === t ? "border-primary bg-primary-soft text-primary-ink" : "border-line bg-surface text-muted hover:text-ink"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <CollegeList title={`Top colleges in ${stateList.state}`} colleges={stateList.colleges.filter(keep)} />
        <CollegeList title="Top colleges in India" colleges={colleges.national.filter(keep)} />
      </div>
    </div>
  );
}

function CollegeList({ title, colleges }: { title: string; colleges: College[] }) {
  return (
    <div className="rounded-xl border border-line">
      <h3 className="border-b border-line px-4 py-3 text-sm font-bold">{title}</h3>
      {colleges.length ? (
        <ul className="divide-y divide-line">
          {colleges.map((c) => (
            <li key={c.name} className="flex items-start justify-between gap-3 px-4 py-2.5 text-sm">
              <span>
                <span className="font-medium">{c.name}</span>
                <span className="block text-xs text-muted">{c.city}</span>
              </span>
              <span className="shrink-0 rounded-md bg-surface-2 px-2 py-0.5 text-xs text-muted">{c.type}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-4 py-6 text-center text-sm text-muted">No colleges of this type in the list.</p>
      )}
    </div>
  );
}
