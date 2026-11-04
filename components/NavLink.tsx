"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({ href, exact, children }: { href: string; exact?: boolean; children: React.ReactNode }) {
  const path = usePathname();
  const active = exact ? path === href : path.startsWith(href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex items-center border-b-2 pt-0.5 font-medium transition-colors ${
        active ? "border-accent text-white" : "border-transparent text-white/70 hover:text-white"
      }`}
    >
      {children}
    </Link>
  );
}
