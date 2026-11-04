import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  Award,
  BookOpen,
  Briefcase,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  Compass,
  FileText,
  IndianRupee,
  Landmark,
  Route,
  Sparkles,
  TrendingUp,
  Wrench,
} from "lucide-react";
import { getAll, getBySlug, getRelated } from "@/lib/roadmaps";
import { colleges } from "@/lib/colleges";
import { SITE_URL } from "@/lib/site";
import type { Roadmap } from "@/lib/types";
import { BookmarkButton } from "@/components/BookmarkButton";
import { RoadmapCard } from "@/components/RoadmapCard";
import { TypeTag } from "@/components/Pills";
import { BulletList, Field, Section } from "@/components/detail/Section";
import { StatGrid } from "@/components/detail/StatGrid";
import { Timeline } from "@/components/detail/Timeline";
import { Chips } from "@/components/detail/SkillChips";
import { SalaryLadder } from "@/components/detail/SalaryLadder";
import { CollegeExplorer } from "@/components/detail/CollegeExplorer";
import { FaqAccordion } from "@/components/detail/FaqAccordion";
import { TocRail, TocTabs, type TocItem } from "@/components/detail/Toc";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getAll().map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = getBySlug((await params).slug);
  if (!r) return {};
  const title = `${r.title} Roadmap: Salary, Skills & Career Path`;
  return {
    title,
    description: r.tagline,
    alternates: { canonical: `/roadmaps/${r.slug}` },
    openGraph: { title, description: r.tagline, url: `/roadmaps/${r.slug}` },
  };
}

const dots = (s: string) => s.split(" · ").map((x) => x.trim()).filter(Boolean);

function tocFor(r: Roadmap): TocItem[] {
  return [
    { id: "overview", label: "Overview" },
    { id: "eligibility", label: "Eligibility" },
    r.entranceExams && { id: "entrance-exams", label: "Entrance exams" },
    { id: "skills", label: "Skills" },
    { id: "roadmap", label: "Roadmap" },
    { id: "certifications", label: "Certifications" },
    { id: "salary", label: "Salary" },
    { id: "future-scope", label: "Future scope" },
    r.opportunities && { id: "opportunities", label: "Opportunities" },
    { id: "colleges", label: "Top colleges" },
    { id: "mistakes", label: "Mistakes to avoid" },
    { id: "resources", label: "Resources" },
    { id: "faqs", label: "FAQs" },
  ].filter((x): x is TocItem => Boolean(x));
}

export default async function RoadmapPage({ params }: Props) {
  const r = getBySlug((await params).slug);
  if (!r) notFound();

  const toc = tocFor(r);
  const related = getRelated(r);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Career Roadmaps", item: `${SITE_URL}/roadmaps` },
        { "@type": "ListItem", position: 2, name: r.title, item: `${SITE_URL}/roadmaps/${r.slug}` },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: r.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex items-center gap-1">
          <li>
            <Link href="/roadmaps" className="hover:text-ink">
              Roadmaps
            </Link>
          </li>
          <li aria-hidden>
            <ChevronRight className="size-3.5" />
          </li>
          <li aria-current="page" className="truncate text-ink">
            {r.title}
          </li>
        </ol>
      </nav>

      <header className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-surface text-3xl shadow-card ring-1 ring-line" aria-hidden>
            {r.emoji}
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-primary-ink">
                Technology · {r.type === "career" ? "Career" : "Degree"}
              </span>
              <TypeTag type={r.type} />
            </div>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">{r.title}</h1>
            <p className="mt-2 max-w-2xl text-muted">{r.tagline}</p>
          </div>
        </div>
        <BookmarkButton slug={r.slug} title={r.title} withLabel />
      </header>

      <div className="mt-6">
        <StatGrid r={r} />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[200px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <TocRail items={toc} />
        </aside>

        <div className="min-w-0 space-y-5">
          <TocTabs items={toc} />

          <Section id="overview" title="Overview" icon={<Compass className="size-4" />}>
            <div className="grid gap-5">
              <Field label="What this is">{r.overview.whatItIs}</Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Suitable for">{r.overview.suitableFor}</Field>
                <Field label="Who enjoys this">{r.overview.whoEnjoys}</Field>
              </div>
            </div>
          </Section>

          <Section id="eligibility" title="Eligibility" icon={<ClipboardCheck className="size-4" />}>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Qualifications">
                <BulletList items={r.eligibility.qualifications} marker="check" />
              </Field>
              <Field label="Alternative paths">
                <BulletList items={r.eligibility.alternativePaths} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Relevant degrees">
                  <Chips items={dots(r.eligibility.relevantDegrees)} tone="primary" />
                </Field>
              </div>
            </div>
          </Section>

          {r.entranceExams && (
            <Section id="entrance-exams" title="Entrance exams" icon={<FileText className="size-4" />}>
              <ResponsiveTable
                columns={["Exam", "Conducted by", "When", "Eligibility"]}
                rows={r.entranceExams.map((e) => [e.exam, e.body, e.when, e.eligibility])}
              />
            </Section>
          )}

          <Section id="skills" title="Skills" icon={<Wrench className="size-4" />}>
            <div className="space-y-5">
              <Field label="Technical skills">
                <Chips items={r.skills.technical} tone="primary" />
              </Field>
              <Field label="Soft skills">
                <Chips items={r.skills.soft} />
              </Field>
              {r.skills.tools && (
                <Field label="Tools">
                  <Chips items={r.skills.tools} />
                </Field>
              )}
              {r.skills.languages && <Field label="Languages">{r.skills.languages}</Field>}
            </div>
          </Section>

          <Section id="roadmap" title="Step-by-step roadmap" icon={<Route className="size-4" />}>
            <Timeline steps={r.steps} />
          </Section>

          <Section id="certifications" title="Certifications" icon={<Award className="size-4" />}>
            <ResponsiveTable
              columns={["Certification", "Difficulty", "Cost", "Duration", "Importance"]}
              rows={r.certifications.map((c) => [c.name, c.difficulty, c.cost, c.duration, c.importance])}
            />
          </Section>

          <Section id="salary" title="Salary progression" icon={<IndianRupee className="size-4" />}>
            <SalaryLadder salary={r.salaryProgression} />
          </Section>

          <Section id="future-scope" title="Future scope" icon={<TrendingUp className="size-4" />}>
            <dl className="grid gap-5 sm:grid-cols-2">
              {[
                ["Growth", r.futureScope.growth],
                ["Industry demand", r.futureScope.industryDemand],
                ["International", r.futureScope.international],
                ["Remote work", r.futureScope.remote],
                ["AI risk", r.futureScope.aiRisk],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</dt>
                  <dd className="mt-1.5 leading-relaxed">{value}</dd>
                </div>
              ))}
            </dl>
          </Section>

          {r.opportunities && (
            <Section id="opportunities" title="Career opportunities" icon={<Briefcase className="size-4" />}>
              <div className="space-y-5">
                <Field label="Roles">
                  <Chips items={r.opportunities.roles} tone="primary" />
                </Field>
                <div className="grid gap-5 sm:grid-cols-2">
                  {r.opportunities.governmentJobs.length > 0 && (
                    <Field label="Government jobs">
                      <BulletList items={r.opportunities.governmentJobs} />
                    </Field>
                  )}
                  <div className="space-y-5">
                    <Field label="Private jobs">{r.opportunities.privateJobs}</Field>
                    <Field label="Abroad">{r.opportunities.abroad}</Field>
                  </div>
                </div>
              </div>
            </Section>
          )}

          <Section id="colleges" title="Top colleges" icon={<Landmark className="size-4" />}>
            {r.courseColleges && (
              <div className="mb-6">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Top colleges for {r.title}</h3>
                <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                  {r.courseColleges.map((c) => (
                    <li key={c.name} className="rounded-xl border border-line bg-surface-2/60 px-4 py-3">
                      <span className="font-semibold">{c.name}</span>
                      <span className="block text-sm text-muted">{c.city}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <CollegeExplorer colleges={colleges} />
          </Section>

          <Section id="mistakes" title="Common mistakes to avoid" icon={<AlertTriangle className="size-4" />}>
            <ul className="space-y-2">
              {r.mistakes.map((m) => (
                <li key={m} className="flex gap-3 rounded-xl border border-warn/25 bg-warn-soft px-4 py-3 leading-relaxed">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
                  {m}
                </li>
              ))}
            </ul>
          </Section>

          <Section id="resources" title="Learning resources" icon={<BookOpen className="size-4" />}>
            <div className="grid gap-5 sm:grid-cols-2">
              {[
                ["Books", r.resources.books],
                ["Websites", r.resources.websites],
                ["Courses", r.resources.courses],
                ["Practice", r.resources.practice],
                ["YouTube", r.resources.youtube],
              ].map(([label, value]) => (
                <Field key={label} label={label}>
                  <Chips items={dots(value)} />
                </Field>
              ))}
            </div>
          </Section>

          <Section id="faqs" title="FAQs" icon={<CircleHelp className="size-4" />}>
            <FaqAccordion faqs={r.faqs} />
          </Section>
        </div>
      </div>

      <section aria-labelledby="related-title" className="mt-12">
        <h2 id="related-title" className="text-xl font-bold tracking-tight">
          Related roadmaps
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((x) => (
            <RoadmapCard key={x.slug} r={x} headingLevel={3} />
          ))}
        </div>
      </section>

      <section className="mt-12 flex flex-col items-start gap-4 rounded-2xl bg-navy bg-[radial-gradient(ellipse_at_top_right,rgb(28_83_209/0.55),transparent_60%)] p-6 text-white ring-1 ring-white/10 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-white">
            <Sparkles className="size-5 text-glow" aria-hidden /> Want guidance on this path?
          </h2>
          <p className="mt-1 text-white/75">Talk to a TechCadd counsellor about becoming a {r.title}.</p>
        </div>
        <Link
          href="/contact"
          className="shrink-0 rounded-full bg-accent px-6 py-3 text-sm font-bold text-accent-ink transition-opacity hover:opacity-90 focus-visible:outline-accent"
        >
          Talk to a counsellor
        </Link>
      </section>
    </div>
  );
}

/** A table on wide screens, stacked cards on narrow ones. */
function ResponsiveTable({ columns, rows }: { columns: string[]; rows: string[][] }) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-xl border border-line md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-2 text-xs uppercase tracking-wider text-muted">
            <tr>
              {columns.map((c) => (
                <th key={c} scope="col" className="px-4 py-3 font-semibold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row.join("|")}>
                {row.map((cell, i) =>
                  i === 0 ? (
                    <th key={i} scope="row" className="px-4 py-3 font-semibold">
                      {cell}
                    </th>
                  ) : (
                    <td key={i} className="px-4 py-3">
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="space-y-3 md:hidden">
        {rows.map((row) => (
          <li key={row.join("|")} className="rounded-xl border border-line p-4">
            <p className="font-semibold">{row[0]}</p>
            <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
              {row.slice(1).map((cell, i) => (
                <div key={i}>
                  <dt className="text-xs text-muted">{columns[i + 1]}</dt>
                  <dd>{cell}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
