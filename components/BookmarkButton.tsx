"use client";

import { Bookmark } from "lucide-react";
import { useBookmarks } from "@/lib/storage";

export function BookmarkButton({ slug, title, withLabel }: { slug: string; title: string; withLabel?: boolean }) {
  const { isSaved, toggle } = useBookmarks();
  const saved = isSaved(slug);
  return (
    <button
      type="button"
      onClick={() => toggle(slug)}
      aria-pressed={saved}
      aria-label={withLabel ? undefined : saved ? `Remove ${title} from saved` : `Save ${title}`}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border text-sm font-medium transition-colors ${
        withLabel ? "px-3 py-2" : "size-8 justify-center"
      } ${
        saved
          ? "border-primary bg-primary-soft text-primary-ink"
          : "border-line bg-surface text-muted hover:border-primary hover:text-primary-ink"
      }`}
    >
      <Bookmark className="size-4" fill={saved ? "currentColor" : "none"} aria-hidden />
      {withLabel && (saved ? "Saved" : "Save")}
    </button>
  );
}
