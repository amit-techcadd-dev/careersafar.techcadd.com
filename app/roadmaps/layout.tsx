import { DocsNav } from "@/components/DocsNav";
import { getNavGroups } from "@/lib/roadmaps";

export default function RoadmapsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[90rem] lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
      <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] self-start border-r border-line lg:block">
        <DocsNav groups={getNavGroups()} />
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
