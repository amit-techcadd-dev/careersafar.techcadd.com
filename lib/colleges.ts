import data from "@/data/colleges.json";
import type { Colleges } from "./types";

export const colleges = data as Colleges;
export const DEFAULT_STATE = "Punjab";
export const COLLEGE_TYPES = ["Government", "Private", "Deemed", "Autonomous"] as const;
