import { Clock } from "lucide-react";
import type { Roadmap } from "@/lib/types";

export function Timeline({ steps }: { steps: Roadmap["steps"] }) {
  return (
    <ol className="relative">
      {steps.map((s, i) => {
        const last = i === steps.length - 1;
        return (
          <li key={s.step} className="relative flex gap-4 pb-6 last:pb-0">
            {!last && <span className="absolute left-5 top-11 bottom-1 w-0.5 -translate-x-1/2 bg-primary-soft" aria-hidden />}
            <span
              className={`relative z-10 grid size-10 shrink-0 place-items-center rounded-full text-sm font-extrabold ${
                last ? "bg-primary text-white" : "border-2 border-primary bg-surface text-primary-ink"
              }`}
              aria-hidden
            >
              {s.step}
            </span>
            <div className="min-w-0 flex-1 rounded-xl border border-line bg-surface-2/60 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="font-bold">
                  <span className="sr-only">Step {s.step}: </span>
                  {s.milestone}
                </h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary-ink">
                  <Clock className="size-3" aria-hidden />
                  {s.time}
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.whatToDo}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
