import { AlertTriangle, Hash, Info } from "lucide-react";

/** A numbered documentation section with a linkable heading. */
export function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} data-section aria-labelledby={`${id}-title`} className="border-t border-line pt-8">
      <div className="group flex items-baseline gap-3">
        <span className="doc-section-number text-sm font-semibold tabular-nums text-primary-ink" aria-hidden />
        <h2 id={`${id}-title`} className="text-2xl font-bold tracking-tight">
          {title}
        </h2>
        <a
          href={`#${id}`}
          aria-label={`Link to ${title}`}
          className="self-center text-muted opacity-0 transition-opacity hover:text-primary-ink focus-visible:opacity-100 group-hover:opacity-100"
        >
          <Hash className="size-4" aria-hidden />
        </a>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** A subheading and its content. */
export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-semibold">{label}</h3>
      <div className="mt-2 leading-relaxed">{children}</div>
    </div>
  );
}

/** Label and value rows, like a reference table. */
export function PropertyList({ rows }: { rows: [label: string, value: React.ReactNode][] }) {
  return (
    <dl className="divide-y divide-line border-y border-line">
      {rows.map(([label, value]) => (
        <div key={label} className="grid gap-1 py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
          <dt className="text-sm font-semibold text-heading">{label}</dt>
          <dd className="leading-relaxed">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

const CALLOUTS = {
  note: { icon: Info, box: "border-primary bg-primary-soft/50", text: "text-primary-ink" },
  warning: { icon: AlertTriangle, box: "border-warn bg-warn-soft", text: "text-warn" },
} as const;

export function Callout({
  tone = "note",
  title,
  children,
}: {
  tone?: keyof typeof CALLOUTS;
  title: string;
  children: React.ReactNode;
}) {
  const { icon: Icon, box, text } = CALLOUTS[tone];
  return (
    <aside className={`rounded-r-md border-l-[3px] px-4 py-3 ${box}`}>
      <p className={`flex items-center gap-2 text-sm font-semibold ${text}`}>
        <Icon className="size-4 shrink-0" aria-hidden />
        {title}
      </p>
      <div className="mt-1.5 text-sm leading-relaxed">{children}</div>
    </aside>
  );
}

export function BulletList({ items, marker = "dot" }: { items: string[]; marker?: "dot" | "check" }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5 leading-relaxed">
          <span
            className={`mt-2.5 shrink-0 ${marker === "check" ? "size-1.5 rotate-45 bg-good" : "size-1.5 rounded-full bg-primary"}`}
            aria-hidden
          />
          {item}
        </li>
      ))}
    </ul>
  );
}
