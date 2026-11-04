import data from "@/data/roadmaps.json";
import type { Roadmap } from "./types";

const roadmaps = (data as Roadmap[]).slice().sort((a, b) => a.rank - b.rank);
const bySlug = new Map(roadmaps.map((r) => [r.slug, r]));
const byTitle = new Map(roadmaps.map((r) => [r.title.toLowerCase(), r]));

export function getAll(): Roadmap[] {
  return roadmaps;
}

export function getBySlug(slug: string): Roadmap | undefined {
  return bySlug.get(slug);
}

/** Roadmaps listed as roles of this one score highest, then same type; ties keep popularity order. */
export function getRelated(roadmap: Roadmap, count = 4): Roadmap[] {
  const roles = new Set(
    (roadmap.opportunities?.roles ?? []).map((t) => byTitle.get(t.toLowerCase())?.slug).filter(Boolean),
  );
  return roadmaps
    .filter((r) => r.slug !== roadmap.slug)
    .map((r) => ({ r, score: (roles.has(r.slug) ? 2 : 0) + (r.type === roadmap.type ? 1 : 0) }))
    .sort((a, b) => b.score - a.score || a.r.rank - b.r.rank)
    .slice(0, count)
    .map((x) => x.r);
}

/** The subset of fields the listing page needs, to keep the client bundle small. */
export type RoadmapSummary = Pick<
  Roadmap,
  "slug" | "rank" | "emoji" | "title" | "type" | "tagline" | "avgSalary" | "salaryMax" | "demand" | "aiRisk"
> & { search: string };

export function getSummaries(): RoadmapSummary[] {
  return roadmaps.map((r) => ({
    slug: r.slug,
    rank: r.rank,
    emoji: r.emoji,
    title: r.title,
    type: r.type,
    tagline: r.tagline,
    avgSalary: r.avgSalary,
    salaryMax: r.salaryMax,
    demand: r.demand,
    aiRisk: r.aiRisk,
    search: [r.title, r.tagline, ...r.skills.technical, ...(r.skills.tools ?? [])].join(" ").toLowerCase(),
  }));
}
