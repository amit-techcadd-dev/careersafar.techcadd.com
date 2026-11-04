import type { Roadmap } from "@/lib/types";

const LEVELS = [
  { key: "entry", label: "Entry" },
  { key: "mid", label: "Mid" },
  { key: "senior", label: "Senior" },
  { key: "leadership", label: "Leadership" },
] as const;

export function SalaryLadder({ salary }: { salary: Roadmap["salaryProgression"] }) {
  return (
    <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Salary by career stage">
      {LEVELS.map((l, i) => (
        <li key={l.key} className="min-w-0 border-t-[3px] pt-2.5" style={{ borderColor: `color-mix(in oklab, var(--primary) ${25 + i * 25}%, var(--border))` }}>
          <p className="text-sm text-muted">{l.label}</p>
          <p className="mt-0.5 font-semibold leading-snug [overflow-wrap:anywhere]">{salary[l.key]}</p>
        </li>
      ))}
    </ol>
  );
}
