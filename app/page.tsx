import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { RoadmapCard } from "@/components/RoadmapCard";
import { getAll, getNavGroups } from "@/lib/roadmaps";

const COVERS = [
  "Eligibility and entrance exams",
  "Technical and soft skills",
  "A step-by-step plan with timings",
  "Certifications worth getting",
  "Salary from entry to leadership",
  "Future demand and AI risk",
  "Top colleges by state",
  "Common mistakes and FAQs",
];

const STEPS = [
  { title: "Pick a path", text: "Search or browse careers and degrees, and compare them by salary, demand and AI risk." },
  { title: "Check the fit", text: "Read who each path suits, what you need to qualify and the skills it asks for." },
  { title: "Follow the plan", text: "Work through the milestones in order, using the listed certifications and resources." },
];

export default function HomePage() {
  const all = getAll();
  const groups = getNavGroups();
  return (
    <>
      <section className="on-navy bg-navy bg-[radial-gradient(ellipse_at_top_right,rgb(28_83_209/0.5),transparent_60%)] text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-center">
          <div>
            <p className="text-sm font-semibold text-accent">TechCadd Career Roadmaps</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Find your path into technology, one step at a time.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">
              Clear guides to {all.length} technology careers and degrees, covering what to learn, what it pays and what
              to do next.
            </p>
            <Link
              href="/roadmaps"
              className="mt-8 inline-flex items-center gap-2 rounded-md bg-accent px-5 py-2.5 font-semibold text-accent-ink transition-opacity hover:opacity-90"
            >
              Browse all roadmaps <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <div className="rounded-lg border border-white/15 bg-white/5 p-5">
            <h2 className="font-sans text-sm font-semibold text-white">What every roadmap covers</h2>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              {COVERS.map((c) => (
                <li key={c} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-14 px-4 py-14 sm:px-6">
        <section aria-labelledby="start-title">
          <h2 id="start-title" className="text-2xl font-bold tracking-tight">
            How to use these guides
          </h2>
          <ol className="mt-5 grid gap-6 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="border-t-[3px] border-primary pt-3">
                <p className="text-sm font-semibold tabular-nums text-primary-ink">Step {i + 1}</p>
                <h3 className="mt-1 font-semibold">{s.title}</h3>
                <p className="mt-1 leading-relaxed text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="popular-title">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="popular-title" className="text-2xl font-bold tracking-tight">
              Most popular
            </h2>
            <Link href="/roadmaps" className="text-sm font-semibold text-primary-ink hover:underline">
              View all
            </Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {all.slice(0, 6).map((r) => (
              <RoadmapCard key={r.slug} r={r} headingLevel={3} />
            ))}
          </div>
        </section>

        <section aria-labelledby="az-title">
          <h2 id="az-title" className="text-2xl font-bold tracking-tight">
            All roadmaps, A–Z
          </h2>
          <div className="mt-5 grid gap-8 md:grid-cols-[2fr_1fr]">
            {groups.map((g) => (
              <div key={g.label}>
                <h3 className="border-b border-line pb-2 font-semibold">{g.label}</h3>
                <ul className={`mt-3 grid gap-x-6 gap-y-1.5 ${g.items.length > 15 ? "sm:grid-cols-2" : ""}`}>
                  {g.items.map((r) => (
                    <li key={r.slug}>
                      <Link href={`/roadmaps/${r.slug}`} className="text-muted hover:text-primary-ink hover:underline">
                        {r.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
