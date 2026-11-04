import type { Roadmap } from "@/lib/types";
import { Callout } from "./Section";
import { ScoreBar } from "./ScoreBar";

/** The quick reference panel at the top of a roadmap. */
export function StatGrid({ r }: { r: Roadmap }) {
  const stats = [
    { label: "Average salary", value: r.avgSalary },
    { label: "Difficulty", value: r.difficulty },
    { label: "Time to job-ready", value: r.timeToJobReady },
    r.duration && { label: "Duration", value: r.duration },
    r.approxFees && { label: "Approx fees", value: r.approxFees },
  ].filter((s): s is Exclude<typeof s, string | undefined> => Boolean(s));

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-line bg-surface-2/60 p-5">
        <h2 className="font-sans text-sm font-semibold">At a glance</h2>
        <dl className="mt-2 grid gap-x-8 sm:grid-cols-2">
          {stats.map(({ label, value }) => (
            <div key={label} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="text-right text-sm font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
          <ScoreBar label="Future demand" value={r.demand.label} score={r.demand.score} higherIsBetter />
          <ScoreBar label="AI risk" value={r.aiRisk.label} score={r.aiRisk.score} higherIsBetter={false} />
        </div>
      </div>
      <Callout title="Demand outlook">{r.demandNote}</Callout>
    </div>
  );
}

export function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
