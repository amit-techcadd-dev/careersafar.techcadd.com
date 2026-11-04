import Link from "next/link";
import { SITE_NAME } from "@/lib/site";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface-2">
      <div className="mx-auto flex max-w-[90rem] flex-col gap-4 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Logo height={18} />
          <p>
            © {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
          </p>
        </div>
        <nav aria-label="Footer" className="flex gap-4">
          <Link href="/roadmaps" className="hover:text-ink">
            Roadmaps
          </Link>
        </nav>
      </div>
    </footer>
  );
}
