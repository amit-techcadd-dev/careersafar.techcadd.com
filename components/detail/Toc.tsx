"use client";

import { useEffect, useRef, useState } from "react";

export type TocItem = { id: string; label: string };

/** Tracks which section is in view; shared by the desktop rail and the mobile tab bar. */
function useActiveSection(items: TocItem[]) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    const visible = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.set(e.target.id, e.boundingClientRect.top);
          else visible.delete(e.target.id);
        }
        const first = items.find((i) => visible.has(i.id));
        if (first) setActive(first.id);
      },
      { rootMargin: "-80px 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);
  return active;
}

export function TocRail({ items }: { items: TocItem[] }) {
  const active = useActiveSection(items);
  return (
    <nav aria-label="On this page" className="sticky top-6">
      <p className="px-3 text-xs font-semibold uppercase tracking-wider text-muted">On this page</p>
      <ul className="mt-2 space-y-0.5 border-l border-line">
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              aria-current={active === i.id ? "location" : undefined}
              className={`-ml-px block border-l-2 px-3 py-1.5 text-sm transition-colors ${
                active === i.id ? "border-primary font-semibold text-primary-ink" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function TocTabs({ items }: { items: TocItem[] }) {
  const active = useActiveSection(items);
  const bar = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = bar.current?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (el && bar.current) {
      bar.current.scrollTo({ left: el.offsetLeft - 16, behavior: "smooth" });
    }
  }, [active]);

  return (
    <nav aria-label="On this page" className="sticky top-0 z-30 -mx-4 border-b border-line bg-bg/95 backdrop-blur sm:-mx-6 lg:hidden">
      <ul ref={bar} className="no-scrollbar flex gap-1 overflow-x-auto px-4 py-2 sm:px-6">
        {items.map((i) => (
          <li key={i.id} data-id={i.id} className="shrink-0">
            <a
              href={`#${i.id}`}
              aria-current={active === i.id ? "location" : undefined}
              className={`block rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                active === i.id ? "bg-primary-soft text-primary-ink" : "text-muted hover:text-ink"
              }`}
            >
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
