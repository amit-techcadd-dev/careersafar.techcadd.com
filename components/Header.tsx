import Link from "next/link";
import Image from "next/image";
import { Home, Map } from "lucide-react";
import { NavLink } from "./NavLink";

export function Header() {
  return (
    <header className="border-b border-line bg-bg">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 pt-3 sm:px-6">
        <Link href="/" className="flex w-fit items-center gap-2 font-bold tracking-tight" aria-label="TechCadd home">
          <Image src="/logo.svg" alt="" width={28} height={28} priority />
          <span className="text-lg">
            Tech<span className="text-primary">Cadd</span>
          </span>
        </Link>
        <nav aria-label="Main" className="-mb-px flex gap-5 text-sm">
          <NavLink href="/" exact>
            <Home className="size-4" aria-hidden /> Home
          </NavLink>
          <NavLink href="/roadmaps">
            <Map className="size-4" aria-hidden /> Career Roadmaps
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
