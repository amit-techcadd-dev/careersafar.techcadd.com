import type { Roadmap } from "@/lib/types";

const LEVELS = [
  { key: "entry", label: "Entry", height: "h-[35%]" },
  { key: "mid", label: "Mid", height: "h-[55%]" },
  { key: "senior", label: "Senior", height: "h-[78%]" },
  { key: "leadership", label: "Leadership", height: "h-full" },
] as const;

export function SalaryLadder({ salary }: { salary: Roadmap["salaryProgression"] }) {
  return (
    <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Salary by career stage">
      {LEVELS.map((l, i) => (
        <li key={l.key} className="flex min-w-0 flex-col">
          <div className="flex h-28 items-end sm:h-36" aria-hidden>
            <div
              className={`w-full rounded-t-xl ${l.height}`}
              style={{ background: `color-mix(in oklab, var(--primary) ${30 + i * 22}%, var(--primary-soft))` }}
            />
          </div>
          <div className="rounded-b-xl border border-t-0 border-line bg-surface-2/60 p-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">{l.label}</p>
            <p className="mt-0.5 font-bold leading-snug [overflow-wrap:anywhere]">{salary[l.key]}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
