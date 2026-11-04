import { z } from "zod";

const text = z.string().min(1);

export const ScoreSchema = z.object({ label: text, score: z.number().int().min(0).max(100) });

export const RoadmapSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  rank: z.number().int().positive(),
  emoji: text,
  title: text,
  type: z.enum(["career", "degree"]),
  tagline: text,
  avgSalary: text,
  salaryMin: z.number(),
  salaryMax: z.number(),
  difficulty: text,
  timeToJobReady: text,
  duration: text.optional(),
  approxFees: text.optional(),
  demand: ScoreSchema,
  aiRisk: ScoreSchema,
  popularity: z.number(),
  lastUpdated: text,
  demandNote: text,
  overview: z.object({ whatItIs: text, suitableFor: text, whoEnjoys: text }),
  eligibility: z.object({
    qualifications: z.array(text).min(1),
    relevantDegrees: text,
    alternativePaths: z.array(text).min(1),
  }),
  entranceExams: z
    .array(z.object({ exam: text, body: text, when: text, eligibility: text }))
    .min(1)
    .optional(),
  skills: z.object({
    technical: z.array(text).min(1),
    soft: z.array(text).min(1),
    tools: z.array(text).min(1).optional(),
    languages: text.optional(),
  }),
  steps: z
    .array(z.object({ step: z.number().int(), milestone: text, whatToDo: text, time: text }))
    .min(1),
  certifications: z
    .array(z.object({ name: text, difficulty: text, cost: text, duration: text, importance: text }))
    .min(1),
  salaryProgression: z.object({ entry: text, mid: text, senior: text, leadership: text }),
  futureScope: z.object({
    growth: text,
    industryDemand: text,
    international: text,
    remote: text,
    aiRisk: text,
  }),
  opportunities: z
    .object({
      roles: z.array(text).min(1),
      governmentJobs: z.array(text),
      privateJobs: text,
      abroad: text,
    })
    .optional(),
  courseColleges: z.array(z.object({ name: text, city: text })).min(1).optional(),
  mistakes: z.array(text).min(1),
  resources: z.object({
    books: text,
    websites: text,
    courses: text,
    practice: text,
    youtube: text,
  }),
  faqs: z.array(z.object({ q: text, a: text })).min(1),
});

export const CollegeSchema = z.object({ name: text, city: text, type: text });

export const CollegesSchema = z.object({
  national: z.array(CollegeSchema).min(1),
  byState: z.array(z.object({ state: text, colleges: z.array(CollegeSchema).min(1) })).min(1),
});

export type Roadmap = z.infer<typeof RoadmapSchema>;
export type College = z.infer<typeof CollegeSchema>;
export type Colleges = z.infer<typeof CollegesSchema>;
export type RoadmapType = Roadmap["type"];
