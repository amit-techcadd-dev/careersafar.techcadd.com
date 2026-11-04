export function Chips({ items, tone = "neutral" }: { items: string[]; tone?: "neutral" | "primary" }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <li
          key={item}
          className={`rounded px-2 py-0.5 text-sm ${
            tone === "primary" ? "bg-primary-soft font-medium text-primary-ink" : "bg-surface-2 ring-1 ring-inset ring-line"
          }`}
        >
          {item}
        </li>
      ))}
    </ul>
  );
}
