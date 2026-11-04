import type { Metadata } from "next";
import { Suspense } from "react";
import { RoadmapFilters } from "@/components/RoadmapFilters";
import { RoadmapCard } from "@/components/RoadmapCard";
import { getSummaries } from "@/lib/roadmaps";

export const metadata: Metadata = {
  title: "Technology Career Roadmaps",
  description:
    "Explore technology career and degree roadmaps: required skills, salary, future scope and step-by-step milestones.",
  alternates: { canonical: "/roadmaps" },
};

export default function RoadmapsPage() {
  const roadmaps = getSummaries();
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Career Roadmaps</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Career Roadmaps</h1>
      <p className="mt-2 text-muted">Explore career paths, required skills, salary, future scope and milestones.</p>
      {/* useSearchParams needs a Suspense boundary; the fallback is the unfiltered grid. */}
      <Suspense
        fallback={
          <>
            <div className="mt-6 grid gap-3 md:grid-cols-[2fr_1fr_1fr]" aria-hidden>
              <div className="h-12 rounded-xl border border-line bg-surface" />
              <div className="hidden h-12 rounded-xl border border-line bg-surface md:block" />
              <div className="hidden h-12 rounded-xl border border-line bg-surface md:block" />
            </div>
            <p className="mt-4 py-1.5 text-sm text-muted">{roadmaps.length} roadmaps</p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {roadmaps.map((r) => (
                <RoadmapCard key={r.slug} r={r} />
              ))}
            </div>
          </>
        }
      >
        <RoadmapFilters roadmaps={roadmaps} />
      </Suspense>
    </div>
  );
}
