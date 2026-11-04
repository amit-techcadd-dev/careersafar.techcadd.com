import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { RoadmapSummary } from "@/lib/roadmaps";
import { BookmarkButton } from "./BookmarkButton";
import { DemandPill, TypeTag } from "./Pills";

type CardData = Pick<RoadmapSummary, "slug" | "emoji" | "title" | "type" | "avgSalary" | "demand">;

export function RoadmapCard({ r, headingLevel = 2 }: { r: CardData; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as const;
  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 shadow-card transition-shadow hover:shadow-md">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-xl" aria-hidden>
          {r.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <H className="font-bold leading-snug">{r.title}</H>
          <div className="mt-0.5 flex items-center gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-primary-ink">Technology</span>
            <TypeTag type={r.type} />
          </div>
        </div>
        <BookmarkButton slug={r.slug} title={r.title} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-bold">{r.avgSalary}</span>
        <DemandPill {...r.demand} />
      </div>
      <Link
        href={`/roadmaps/${r.slug}`}
        className="mt-auto flex items-center justify-center gap-1.5 rounded-full bg-primary-soft py-2.5 text-sm font-semibold text-primary-ink transition-colors hover:bg-primary-soft-hover"
      >
        View Roadmap <ArrowRight className="size-4" aria-hidden />
        <span className="sr-only">for {r.title}</span>
      </Link>
    </article>
  );
}
