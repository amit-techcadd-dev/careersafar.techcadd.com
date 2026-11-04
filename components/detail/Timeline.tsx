import { Clock } from "lucide-react";
import type { Roadmap } from "@/lib/types";

export function Timeline({ steps }: { steps: Roadmap["steps"] }) {
  return (
    <ol>
      {steps.map((s, i) => {
        const last = i === steps.length - 1;
        return (
          <li key={s.step} className="relative flex gap-4 pb-7 last:pb-0">
            {!last && <span className="absolute bottom-0 left-4 top-8 w-px -translate-x-1/2 bg-line" aria-hidden />}
            <span
              className={`relative grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold tabular-nums ${
                last ? "bg-accent text-accent-ink" : "bg-primary-soft text-primary-ink"
              }`}
              aria-hidden
            >
              {s.step}
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="font-semibold">
                  <span className="sr-only">Step {s.step}: </span>
                  {s.milestone}
                </h3>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted">
                  <Clock className="size-3" aria-hidden />
                  {s.time}
                </span>
              </div>
              <p className="mt-1 leading-relaxed text-muted">{s.whatToDo}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
