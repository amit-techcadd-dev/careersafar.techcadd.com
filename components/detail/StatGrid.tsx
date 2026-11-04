import { CalendarClock, Clock, GaugeCircle, GraduationCap, IndianRupee, Wallet } from "lucide-react";
import type { Roadmap } from "@/lib/types";
import { ScoreBar } from "./ScoreBar";

export function StatGrid({ r }: { r: Roadmap }) {
  const stats = [
    { icon: IndianRupee, label: "Average salary", value: r.avgSalary },
    { icon: GaugeCircle, label: "Difficulty", value: r.difficulty },
    { icon: Clock, label: "Time to job-ready", value: r.timeToJobReady },
    r.duration && { icon: GraduationCap, label: "Duration", value: r.duration },
    r.approxFees && { icon: Wallet, label: "Approx fees", value: r.approxFees },
    { icon: CalendarClock, label: "Last updated", value: formatDate(r.lastUpdated) },
  ].filter((s): s is Exclude<typeof s, string | undefined> => Boolean(s));

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6">
      <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
        {stats.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex gap-3">
            <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
            <div className="min-w-0">
              <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</dt>
              <dd className="mt-0.5 font-bold">{value}</dd>
            </div>
          </div>
        ))}
      </dl>
      <div className="mt-6 grid gap-5 border-t border-line pt-5 sm:grid-cols-2">
        <ScoreBar label="Future demand" value={r.demand.label} score={r.demand.score} higherIsBetter />
        <ScoreBar label="AI risk" value={r.aiRisk.label} score={r.aiRisk.score} higherIsBetter={false} />
      </div>
      <p className="mt-4 text-sm text-muted">{r.demandNote}</p>
    </div>
  );
}

function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
