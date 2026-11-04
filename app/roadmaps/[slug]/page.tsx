import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";
import { getAll, getBySlug, getNeighbors, getRelated } from "@/lib/roadmaps";
import { colleges } from "@/lib/colleges";
import { SITE_URL } from "@/lib/site";
import type { Roadmap } from "@/lib/types";
import { BookmarkButton } from "@/components/BookmarkButton";
import { RoadmapCard } from "@/components/RoadmapCard";
import { BulletList, Callout, Field, PropertyList, Section } from "@/components/detail/Section";
import { formatDate, StatGrid } from "@/components/detail/StatGrid";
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
  const { prev, next } = getNeighbors(r.slug);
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
    <div className="px-4 py-8 sm:px-6 lg:px-10 xl:grid xl:grid-cols-[minmax(0,1fr)_13rem] xl:gap-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="doc-article mx-auto w-full min-w-0 max-w-3xl">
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

        <header className="mt-5">
          <p className="text-sm font-semibold text-primary-ink">{r.type === "career" ? "Career" : "Degree"} roadmap</p>
          <div className="mt-1 flex items-start justify-between gap-4">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{r.title}</h1>
            <BookmarkButton slug={r.slug} title={r.title} withLabel />
          </div>
          <p className="mt-3 text-lg leading-relaxed text-muted">{r.tagline}</p>
          <p className="mt-3 text-sm text-muted">Last updated {formatDate(r.lastUpdated)}</p>
        </header>

        <div className="mt-6">
          <StatGrid r={r} />
        </div>

        <div className="mt-8 space-y-10">
          <TocTabs items={toc} />

          <Section id="overview" title="Overview">
            <div className="space-y-5">
              <p className="leading-relaxed">{r.overview.whatItIs}</p>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Suitable for">{r.overview.suitableFor}</Field>
                <Field label="Who enjoys this">{r.overview.whoEnjoys}</Field>
              </div>
            </div>
          </Section>

          <Section id="eligibility" title="Eligibility">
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
            <Section id="entrance-exams" title="Entrance exams">
              <ResponsiveTable
                columns={["Exam", "Conducted by", "When", "Eligibility"]}
                rows={r.entranceExams.map((e) => [e.exam, e.body, e.when, e.eligibility])}
              />
            </Section>
          )}

          <Section id="skills" title="Skills">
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

          <Section id="roadmap" title="Step-by-step roadmap">
            <Timeline steps={r.steps} />
          </Section>

          <Section id="certifications" title="Certifications">
            <ResponsiveTable
              columns={["Certification", "Difficulty", "Cost", "Duration", "Importance"]}
              rows={r.certifications.map((c) => [c.name, c.difficulty, c.cost, c.duration, c.importance])}
            />
          </Section>

          <Section id="salary" title="Salary progression">
            <SalaryLadder salary={r.salaryProgression} />
          </Section>

          <Section id="future-scope" title="Future scope">
            <PropertyList
              rows={[
                ["Growth", r.futureScope.growth],
                ["Industry demand", r.futureScope.industryDemand],
                ["International", r.futureScope.international],
                ["Remote work", r.futureScope.remote],
                ["AI risk", r.futureScope.aiRisk],
              ]}
            />
          </Section>

          {r.opportunities && (
            <Section id="opportunities" title="Career opportunities">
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

          <Section id="colleges" title="Top colleges">
            {r.courseColleges && (
              <div className="mb-6">
                <Field label={`Top colleges for ${r.title}`}>
                  <ul className="grid gap-x-6 sm:grid-cols-2">
                    {r.courseColleges.map((c) => (
                      <li key={c.name} className="border-b border-line py-2.5">
                        <span className="font-medium">{c.name}</span>
                        <span className="block text-sm text-muted">{c.city}</span>
                      </li>
                    ))}
                  </ul>
                </Field>
              </div>
            )}
            <CollegeExplorer colleges={colleges} />
          </Section>

          <Section id="mistakes" title="Common mistakes to avoid">
            <Callout tone="warning" title="Watch out for these">
              <ul className="list-disc space-y-1.5 pl-4 text-base marker:text-warn">
                {r.mistakes.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </Callout>
          </Section>

          <Section id="resources" title="Learning resources">
            <PropertyList
              rows={(
                [
                  ["Books", r.resources.books],
                  ["Websites", r.resources.websites],
                  ["Courses", r.resources.courses],
                  ["Practice", r.resources.practice],
                  ["YouTube", r.resources.youtube],
                ] as const
              ).map(([label, value]) => [label, <Chips key={label} items={dots(value)} />])}
            />
          </Section>

          <Section id="faqs" title="FAQs">
            <FaqAccordion faqs={r.faqs} />
          </Section>
        </div>

        <nav aria-label="Previous and next roadmap" className="mt-12 grid gap-3 sm:grid-cols-2">
          {prev && (
            <Link href={`/roadmaps/${prev.slug}`} className="rounded-lg border border-line p-4 transition-colors hover:border-primary">
              <span className="flex items-center gap-1.5 text-sm text-muted">
                <ArrowLeft className="size-3.5" aria-hidden /> Previous
              </span>
              <span className="mt-0.5 block font-semibold text-primary-ink">{prev.title}</span>
            </Link>
          )}
          {next && (
            <Link
              href={`/roadmaps/${next.slug}`}
              className="rounded-lg border border-line p-4 text-right transition-colors hover:border-primary sm:col-start-2"
            >
              <span className="flex items-center justify-end gap-1.5 text-sm text-muted">
                Next <ArrowRight className="size-3.5" aria-hidden />
              </span>
              <span className="mt-0.5 block font-semibold text-primary-ink">{next.title}</span>
            </Link>
          )}
        </nav>

        <section aria-labelledby="related-title" className="mt-12">
          <h2 id="related-title" className="text-xl font-bold tracking-tight">
            Related roadmaps
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {related.map((x) => (
              <RoadmapCard key={x.slug} r={x} headingLevel={3} />
            ))}
          </div>
        </section>
      </div>

      <aside className="hidden xl:block">
        <TocRail items={toc} />
      </aside>
    </div>
  );
}

/** A table on wide screens, stacked cards on narrow ones. */
function ResponsiveTable({ columns, rows }: { columns: string[]; rows: string[][] }) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-lg border border-line md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-2 text-heading">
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
          <li key={row.join("|")} className="rounded-lg border border-line p-4">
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
