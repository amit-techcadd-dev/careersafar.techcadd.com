/** Colour for a 0–100 score; `higherIsBetter` flips the scale for risk scores. */
export function scoreTone(score: number, higherIsBetter: boolean) {
  const good = higherIsBetter ? score >= 75 : score <= 40;
  const ok = higherIsBetter ? score >= 55 : score <= 55;
  return good ? "good" : ok ? "warn" : "bad";
}

const toneClass = {
  good: "bg-good-soft text-good",
  warn: "bg-warn-soft text-warn",
  bad: "bg-bad-soft text-bad",
} as const;

export function DemandPill({ label, score }: { label: string; score: number }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${toneClass[scoreTone(score, true)]}`}>
      {label} Demand
    </span>
  );
}

export function TypeTag({ type }: { type: "career" | "degree" }) {
  return type === "degree" ? (
    <span className="rounded border border-line bg-surface-2 px-1.5 py-px text-[10px] font-semibold uppercase tracking-wider text-muted">
      Degree
    </span>
  ) : null;
}

export { toneClass };
