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
  "slug" | "rank" | "title" | "type" | "tagline" | "avgSalary" | "salaryMax" | "demand" | "aiRisk"
> & { search: string };

const searchText = (r: Roadmap) =>
  [r.title, r.tagline, ...r.skills.technical, ...(r.skills.tools ?? [])].join(" ").toLowerCase();

export function getSummaries(): RoadmapSummary[] {
  return roadmaps.map((r) => ({
    slug: r.slug,
    rank: r.rank,
    title: r.title,
    type: r.type,
    tagline: r.tagline,
    avgSalary: r.avgSalary,
    salaryMax: r.salaryMax,
    demand: r.demand,
    aiRisk: r.aiRisk,
    search: searchText(r),
  }));
}

export type NavItem = Pick<Roadmap, "slug" | "title">;
export type NavGroup = { label: string; items: NavItem[] };

const az = (type: Roadmap["type"]) =>
  roadmaps.filter((r) => r.type === type).sort((a, b) => a.title.localeCompare(b.title));
const navOrder = [...az("career"), ...az("degree")];

/** Sidebar groups, A–Z within each so a reader can scan for a title. */
export function getNavGroups(): NavGroup[] {
  const item = ({ slug, title }: Roadmap): NavItem => ({ slug, title });
  return [
    { label: "Careers", items: az("career").map(item) },
    { label: "Degrees", items: az("degree").map(item) },
  ];
}

/** The pages before and after this one, in sidebar order. */
export function getNeighbors(slug: string) {
  const i = navOrder.findIndex((r) => r.slug === slug);
  return { prev: navOrder[i - 1], next: navOrder[i + 1] };
}

export type SearchItem = Pick<Roadmap, "slug" | "title" | "type" | "avgSalary"> & { search: string };

/** Only what the header search needs, because it ships with every page. */
export function getSearchIndex(): SearchItem[] {
  return roadmaps.map((r) => ({
    slug: r.slug,
    title: r.title,
    type: r.type,
    avgSalary: r.avgSalary,
    search: searchText(r),
  }));
}
