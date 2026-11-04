/**
 * Reads tech.md and writes data/roadmaps.json and data/colleges.json.
 * Fails (exit 1) if the data doesn't match the expected shape or counts.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { CollegesSchema, RoadmapSchema, type College, type Roadmap } from "../lib/types";

const ROOT = join(__dirname, "..");
const EXPECTED = { total: 36, career: 23, degree: 13 };

function fail(msg: string): never {
  console.error(`parse-roadmaps: ${msg}`);
  process.exit(1);
}

/** Lines of the top-level `## <name>` section. */
function topSection(lines: string[], name: string): string[] {
  const start = lines.findIndex((l) => l === `## ${name}`);
  if (start < 0) fail(`missing section "## ${name}"`);
  const end = lines.findIndex((l, i) => i > start && l.startsWith("## "));
  return lines.slice(start + 1, end < 0 ? undefined : end);
}

/** Split lines into chunks keyed by headings with the given prefix (e.g. "#### "). */
function splitBy(lines: string[], prefix: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  let key: string | null = null;
  for (const line of lines) {
    if (line.startsWith(prefix)) {
      key = line.slice(prefix.length).trim();
      out.set(key, []);
    } else if (key) {
      out.get(key)!.push(line);
    }
  }
  return out;
}

/** Rows of the first markdown table in `lines`, without header and separator. */
function table(lines: string[]): string[][] {
  const rows = lines.filter((l) => l.startsWith("|"));
  return rows.slice(2).map((r) =>
    r
      .slice(1, -1)
      .split("|")
      .map((c) => c.trim()),
  );
}

/** Value after `**Label:**` on a single line. */
function field(lines: string[], label: string): string | undefined {
  const re = new RegExp(`^(?:- )?\\*\\*${label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}:\\*\\* ?(.*)$`);
  for (const l of lines) {
    const m = l.match(re);
    if (m) return m[1].trim();
  }
  return undefined;
}

/** Bullet list that follows a `**Label**` line. */
function listAfter(lines: string[], label: string): string[] {
  const i = lines.findIndex((l) => l.trim() === `**${label}**`);
  if (i < 0) return [];
  const out: string[] = [];
  for (let j = i + 1; j < lines.length; j++) {
    const l = lines[j];
    if (l.startsWith("- ")) out.push(l.slice(2).trim());
    else if (l.trim() === "") {
      if (out.length) break;
    } else break;
  }
  return out;
}

const bullets = (lines: string[]) => lines.filter((l) => l.startsWith("- ")).map((l) => l.slice(2).trim());
const dots = (s: string | undefined) => (s ? s.split(" · ").map((x) => x.trim()).filter(Boolean) : []);

function score(s: string, what: string): { label: string; score: number } {
  const m = s.match(/^(.+?) \((\d+)(?:\/100)?\)$/);
  if (!m) fail(`can't read ${what} score from "${s}"`);
  return { label: m[1], score: Number(m[2]) };
}

function salaryRange(s: string): [number, number] {
  const m = s.match(/₹\s*([\d.]+)\s*[–-]\s*([\d.]+)\s*LPA/);
  if (!m) fail(`can't read salary range from "${s}"`);
  return [Number(m[1]), Number(m[2])];
}

function parseFaqs(lines: string[]): { q: string; a: string }[] {
  const faqs: { q: string; a: string }[] = [];
  for (const l of lines) {
    if (l.trim() === "---") break;
    const q = l.match(/^\*\*(.+)\*\*$/);
    if (q) faqs.push({ q: q[1].trim(), a: "" });
    else if (l.trim() && faqs.length) {
      const last = faqs[faqs.length - 1];
      last.a = last.a ? `${last.a}\n\n${l.trim()}` : l.trim();
    }
  }
  return faqs;
}

function parseRoadmap(slug: string, heading: string, body: string[]): Roadmap {
  const h = heading.match(/^(\d+)\. (\S+) (.+)$/u);
  if (!h) fail(`bad roadmap heading "${heading}"`);
  const [, rank, emoji, title] = h;

  const preamble = body.slice(0, body.findIndex((l) => l.startsWith("#### ")));
  const typeLine = preamble.find((l) => /^\*\*(Career|Degree)\*\*/.test(l));
  if (!typeLine) fail(`${slug}: missing Career/Degree line`);
  const type = typeLine.startsWith("**Career**") ? "career" : "degree";
  const tagline = preamble.find((l) => l.startsWith("> "))?.slice(2).trim() ?? "";

  const metrics = new Map(table(preamble).map(([k, v]) => [k, v]));
  const m = (k: string) => metrics.get(k);
  const avgSalary = m("Average salary") ?? "";
  const [salaryMin, salaryMax] = salaryRange(avgSalary);

  const s = splitBy(body, "#### ");
  const sec = (name: string) => s.get(name) ?? [];

  const ov = sec("Overview");
  const el = sec("Eligibility");
  const sk = sec("Skills");
  const fs = sec("Future scope");
  const lr = sec("Learning resources");
  const sp = table(sec("Salary progression"))[0] ?? [];

  const exams = s.has("Entrance exams")
    ? table(sec("Entrance exams")).map(([exam, body, when, eligibility]) => ({ exam, body, when, eligibility }))
    : undefined;

  const opp = s.has("Career opportunities") ? sec("Career opportunities") : undefined;
  const colleges = s.has("Course-specific colleges")
    ? bullets(sec("Course-specific colleges")).map((b) => {
        const [name, city] = b.split(" — ");
        return { name: name.trim(), city: (city ?? "").trim() };
      })
    : undefined;

  const tools = dots(field(sk, "Tools"));

  return {
    slug,
    rank: Number(rank),
    emoji,
    title: title.trim(),
    type,
    tagline,
    avgSalary,
    salaryMin,
    salaryMax,
    difficulty: m("Difficulty") ?? "",
    timeToJobReady: m("Time to job-ready") ?? "",
    duration: m("Duration"),
    approxFees: m("Approx fees"),
    demand: score(m("Future demand") ?? "", "demand"),
    aiRisk: score(m("AI risk") ?? "", "AI risk"),
    popularity: Number(m("Popularity score")),
    lastUpdated: m("Last updated") ?? "",
    demandNote: field(preamble, "Demand note") ?? "",
    overview: {
      whatItIs: field(ov, "What this is") ?? "",
      suitableFor: field(ov, "Suitable for") ?? "",
      whoEnjoys: field(ov, "Who enjoys this") ?? "",
    },
    eligibility: {
      qualifications: listAfter(el, "Qualifications"),
      relevantDegrees: field(el, "Relevant degrees") ?? "",
      alternativePaths: listAfter(el, "Alternative paths"),
    },
    entranceExams: exams,
    skills: {
      technical: dots(field(sk, "Technical")),
      soft: dots(field(sk, "Soft")),
      tools: tools.length ? tools : undefined,
      languages: field(sk, "Languages"),
    },
    steps: table(sec("Step-by-step roadmap")).map(([step, milestone, whatToDo, time]) => ({
      step: Number(step),
      milestone,
      whatToDo,
      time,
    })),
    certifications: table(sec("Certifications")).map(([name, difficulty, cost, duration, importance]) => ({
      name,
      difficulty,
      cost,
      duration,
      importance,
    })),
    salaryProgression: { entry: sp[0], mid: sp[1], senior: sp[2], leadership: sp[3] },
    futureScope: {
      growth: field(fs, "Growth") ?? "",
      industryDemand: field(fs, "Industry demand") ?? "",
      international: field(fs, "International") ?? "",
      remote: field(fs, "Remote") ?? "",
      aiRisk: field(fs, "AI risk") ?? "",
    },
    opportunities: opp && {
      roles: dots(field(opp, "Roles")),
      governmentJobs: listAfter(opp, "Government jobs"),
      privateJobs: field(opp, "Private jobs") ?? "",
      abroad: field(opp, "Abroad") ?? "",
    },
    courseColleges: colleges,
    mistakes: bullets(sec("Common mistakes to avoid")),
    resources: {
      books: field(lr, "Books") ?? "",
      websites: field(lr, "Websites") ?? "",
      courses: field(lr, "Courses") ?? "",
      practice: field(lr, "Practice") ?? "",
      youtube: field(lr, "YouTube") ?? "",
    },
    faqs: parseFaqs(sec("FAQs")),
  };
}

function parseRoadmaps(lines: string[]): Roadmap[] {
  const section = topSection(lines, "Roadmap details");
  const roadmaps: Roadmap[] = [];
  for (let i = 0; i < section.length; i++) {
    const a = section[i].match(/^<a id="([^"]+)"><\/a>$/);
    if (!a) continue;
    const headIdx = section.findIndex((l, j) => j > i && l.startsWith("### "));
    let end = section.findIndex((l, j) => j > headIdx && /^<a id="/.test(l));
    if (end < 0) end = section.length;
    roadmaps.push(parseRoadmap(a[1], section[headIdx].slice(4), section.slice(headIdx + 1, end)));
    i = end - 1;
  }
  return roadmaps;
}

function parseColleges(lines: string[]) {
  const section = topSection(lines, "Appendix: Top Colleges lists");
  const rows = (ls: string[]): College[] => table(ls).map(([name, city, type]) => ({ name, city, type }));
  const h3 = splitBy(section, "### ");
  const byState = [...splitBy(h3.get("By state") ?? [], "#### ")].map(([state, ls]) => ({
    state,
    colleges: rows(ls),
  }));
  return { national: rows(h3.get("National") ?? []), byState };
}

function main() {
  const lines = readFileSync(join(ROOT, "tech.md"), "utf8").replace(/\r\n/g, "\n").split("\n");

  const roadmaps = z.array(RoadmapSchema).safeParse(parseRoadmaps(lines));
  if (!roadmaps.success) fail(`roadmap data invalid:\n${z.prettifyError(roadmaps.error)}`);
  const list = roadmaps.data;

  const careers = list.filter((r) => r.type === "career").length;
  const degrees = list.length - careers;
  if (list.length !== EXPECTED.total || careers !== EXPECTED.career || degrees !== EXPECTED.degree) {
    fail(`expected ${EXPECTED.total} roadmaps (${EXPECTED.career} careers, ${EXPECTED.degree} degrees), got ${list.length} (${careers}, ${degrees})`);
  }
  const slugs = new Set(list.map((r) => r.slug));
  if (slugs.size !== list.length) fail("duplicate slugs");

  const colleges = CollegesSchema.safeParse(parseColleges(lines));
  if (!colleges.success) fail(`college data invalid:\n${z.prettifyError(colleges.error)}`);

  mkdirSync(join(ROOT, "data"), { recursive: true });
  writeFileSync(join(ROOT, "data/roadmaps.json"), JSON.stringify(list, null, 2) + "\n");
  writeFileSync(join(ROOT, "data/colleges.json"), JSON.stringify(colleges.data, null, 2) + "\n");
  console.log(
    `parse-roadmaps: wrote ${list.length} roadmaps (${careers} careers, ${degrees} degrees), ` +
      `${colleges.data.national.length} national colleges, ${colleges.data.byState.length} states`,
  );
}

main();
