import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RoadmapCard } from "@/components/RoadmapCard";
import { getAll } from "@/lib/roadmaps";

export default function HomePage() {
  const all = getAll();
  const careers = all.filter((r) => r.type === "career").length;
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary-ink">TechCadd Career Roadmaps</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">
        Find your path into technology, one step at a time.
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        {all.length} roadmaps ({careers} careers and {all.length - careers} degrees) with skills, salaries, future
        scope and a step-by-step plan for each.
      </p>
      <Link
        href="/roadmaps"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-white shadow-card transition-opacity hover:opacity-90"
      >
        Explore all roadmaps <ArrowRight className="size-4" aria-hidden />
      </Link>

      <h2 className="mt-16 text-xl font-bold tracking-tight">Most popular</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {all.slice(0, 8).map((r) => (
          <RoadmapCard key={r.slug} r={r} headingLevel={3} />
        ))}
      </div>
    </div>
  );
}
