"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavGroup } from "@/lib/roadmaps";

const linkClass = (active: boolean) =>
  `block rounded-md px-3 py-1.5 text-sm transition-colors ${
    active ? "bg-primary-soft font-semibold text-primary-ink" : "text-muted hover:bg-surface-2 hover:text-ink"
  }`;

/** The roadmap index, shared by the desktop sidebar and the mobile drawer. */
export function DocsNav({ groups, onNavigate }: { groups: NavGroup[]; onNavigate?: () => void }) {
  const path = usePathname();
  const root = useRef<HTMLElement>(null);

  // Keep the current page visible in the sidebar, without moving the page itself.
  useEffect(() => {
    const box = root.current;
    const el = box?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!box || !el) return;
    const outOfView = el.offsetTop < box.scrollTop || el.offsetTop + el.offsetHeight > box.scrollTop + box.clientHeight;
    if (outOfView) box.scrollTop = el.offsetTop - box.clientHeight / 2;
  }, [path]);

  return (
    <nav ref={root} aria-label="Roadmaps" className="relative h-full overflow-y-auto px-3 py-6">
      <Link
        href="/roadmaps"
        onClick={onNavigate}
        aria-current={path === "/roadmaps" ? "page" : undefined}
        className={linkClass(path === "/roadmaps")}
      >
        All roadmaps
      </Link>
      {groups.map((g) => (
        <div key={g.label} className="mt-6">
          <h2 className="px-3 font-sans text-xs font-semibold uppercase tracking-wider text-heading">
            {g.label} <span className="font-normal text-muted">({g.items.length})</span>
          </h2>
          <ul className="mt-2 space-y-0.5">
            {g.items.map((r) => {
              const href = `/roadmaps/${r.slug}`;
              return (
                <li key={r.slug}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={path === href ? "page" : undefined}
                    className={linkClass(path === href)}
                  >
                    {r.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
