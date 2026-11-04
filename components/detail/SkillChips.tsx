export function Chips({ items, tone = "neutral" }: { items: string[]; tone?: "neutral" | "primary" }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li
          key={item}
          className={`rounded-lg px-2.5 py-1 text-sm ${
            tone === "primary" ? "bg-primary-soft font-medium text-primary-ink" : "border border-line bg-surface-2"
          }`}
        >
          {item}
        </li>
      ))}
    </ul>
  );
}
