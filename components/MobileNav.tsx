"use client";

import { useRef } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import type { NavGroup } from "@/lib/roadmaps";
import { DocsNav } from "./DocsNav";
import { Logo } from "./Logo";

export function MobileNav({ groups }: { groups: NavGroup[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  function open() {
    dialog.current?.showModal();
    // The list has no layout until the dialog opens, so the current page is found here.
    dialog.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "center" });
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label="Open navigation"
        className="-ml-2 grid size-9 place-items-center rounded-md text-white/75 hover:bg-white/10 hover:text-white lg:hidden"
      >
        <Menu className="size-5" aria-hidden />
      </button>
      <dialog
        ref={dialog}
        aria-label="Navigation"
        // The dialog has no padding, so a click on the dialog element itself is a click on the backdrop.
        onClick={(e) => e.target === dialog.current && close()}
        className="m-0 h-dvh max-h-none w-80 max-w-[85vw] bg-surface p-0 text-ink backdrop:bg-navy/60"
      >
        <div className="flex h-full flex-col">
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4">
            <Link href="/" onClick={close} aria-label="TechCadd home">
              <Logo height={22} />
            </Link>
            <button
              type="button"
              onClick={close}
              aria-label="Close navigation"
              className="grid size-9 place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-ink"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <div className="min-h-0 flex-1">
            <DocsNav groups={groups} onNavigate={close} />
          </div>
        </div>
      </dialog>
    </>
  );
}
