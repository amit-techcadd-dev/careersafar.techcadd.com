import Link from "next/link";
import { getNavGroups, getSearchIndex } from "@/lib/roadmaps";
import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";
import { NavLink } from "./NavLink";
import { SearchDialog } from "./SearchDialog";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="on-navy sticky top-0 z-40 bg-navy text-white shadow-[inset_0_-1px_0_rgb(255_255_255/0.1)]">
      <div className="mx-auto flex h-14 max-w-[90rem] items-center gap-3 px-4 sm:px-6">
        <MobileNav groups={getNavGroups()} />
        <Link href="/" className="flex items-center gap-3" aria-label="TechCadd Career Roadmaps home">
          <Logo height={22} tone="white" />
          <span className="hidden border-l border-white/20 pl-3 font-display text-sm font-semibold text-white/85 md:block">
            Career Roadmaps
          </span>
        </Link>
        <nav aria-label="Main" className="ml-6 hidden h-full gap-5 text-sm lg:flex">
          <NavLink href="/" exact>
            Home
          </NavLink>
          <NavLink href="/roadmaps">Roadmaps</NavLink>
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <SearchDialog items={getSearchIndex()} />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
