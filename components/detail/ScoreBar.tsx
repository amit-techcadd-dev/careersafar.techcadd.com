import { scoreTone } from "../Pills";

const barClass = { good: "bg-good", warn: "bg-warn", bad: "bg-bad" } as const;
const textClass = { good: "text-good", warn: "text-warn", bad: "text-bad" } as const;

export function ScoreBar({
  label,
  value,
  score,
  higherIsBetter,
}: {
  label: string;
  value: string;
  score: number;
  higherIsBetter: boolean;
}) {
  const tone = scoreTone(score, higherIsBetter);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</span>
        <span className="text-sm">
          <span className={`font-bold ${textClass[tone]}`}>{value}</span>{" "}
          <span className="text-muted">{score}/100</span>
        </span>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score}
        aria-valuetext={`${value}, ${score} out of 100`}
      >
        <div className={`h-full rounded-full ${barClass[tone]}`} style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}
