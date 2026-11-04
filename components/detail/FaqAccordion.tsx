import { ChevronDown } from "lucide-react";
import type { Roadmap } from "@/lib/types";

export function FaqAccordion({ faqs }: { faqs: Roadmap["faqs"] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {faqs.map((f, i) => (
        <details key={f.q} className="group" open={i === 0}>
          <summary className="flex cursor-pointer items-center justify-between gap-4 py-3.5 hover:text-primary-ink">
            <h3 className="font-semibold text-inherit">{f.q}</h3>
            <ChevronDown className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <div className="space-y-3 pb-4 leading-relaxed text-muted">
            {f.a.split("\n\n").map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}
