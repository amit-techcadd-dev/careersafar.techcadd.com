import Link from "next/link";
import type { RoadmapSummary } from "@/lib/roadmaps";
import { BookmarkButton } from "./BookmarkButton";
import { DemandPill } from "./Pills";

type CardData = Pick<RoadmapSummary, "slug" | "title" | "type" | "tagline" | "avgSalary" | "demand">;

export function RoadmapCard({ r, headingLevel = 2 }: { r: CardData; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as const;
  return (
    <article className="relative flex flex-col rounded-lg border border-line bg-surface p-4 transition-colors hover:border-primary hover:bg-surface-2/50">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-primary-ink">{r.type === "degree" ? "Degree" : "Career"}</p>
          <H className="mt-0.5 font-semibold leading-snug">
            {/* The link's ::after covers the card, so the whole card is clickable. */}
            <Link href={`/roadmaps/${r.slug}`} className="after:absolute after:inset-0 after:rounded-lg">
              {r.title}
            </Link>
          </H>
        </div>
        <BookmarkButton slug={r.slug} title={r.title} />
      </div>
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{r.tagline}</p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 text-sm">
        <span className="font-semibold">{r.avgSalary}</span>
        <DemandPill {...r.demand} />
      </div>
    </article>
  );
}
