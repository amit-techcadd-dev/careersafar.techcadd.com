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
    <div className="px-4 py-8 sm:px-6 lg:px-10">
      <p className="text-sm font-semibold text-primary-ink">Roadmaps</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">All roadmaps</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted">
        Compare technology careers and degrees by salary, demand and AI risk, then open any one for its full plan.
      </p>
      {/* useSearchParams needs a Suspense boundary; the fallback is the unfiltered grid. */}
      <Suspense
        fallback={
          <>
            <div className="mt-6 grid gap-3 md:grid-cols-[2fr_1fr]" aria-hidden>
              <div className="h-10 rounded-md border border-line bg-surface" />
              <div className="hidden h-10 rounded-md border border-line bg-surface md:block" />
            </div>
            <p className="mt-4 py-1.5 text-sm text-muted">{roadmaps.length} roadmaps</p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
