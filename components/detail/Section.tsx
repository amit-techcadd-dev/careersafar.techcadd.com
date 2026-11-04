export function Section({
  id,
  title,
  icon,
  children,
}: {
  id: string;
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section id={id} data-section aria-labelledby={`${id}-title`} className="rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6">
      <h2 id={`${id}-title`} className="flex items-center gap-2.5 text-lg font-bold tracking-tight sm:text-xl">
        <span className="grid size-8 place-items-center rounded-lg bg-primary-soft text-primary-ink" aria-hidden>
          {icon}
        </span>
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** A small label + value block used across sections. */
export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</h3>
      <div className="mt-1.5 leading-relaxed">{children}</div>
    </div>
  );
}

export function BulletList({ items, marker = "dot" }: { items: string[]; marker?: "dot" | "check" }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5 leading-relaxed">
          <span
            className={`mt-2 shrink-0 ${marker === "check" ? "size-1.5 rotate-45 bg-good" : "size-1.5 rounded-full bg-primary"}`}
            aria-hidden
          />
          {item}
        </li>
      ))}
    </ul>
  );
}
