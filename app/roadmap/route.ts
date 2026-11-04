import type { NextRequest } from "next/server";
import { getBySlug } from "@/lib/roadmaps";

/** Old-style links (`/roadmap?c=<slug>`) redirect to `/roadmaps/<slug>` without the query string. */
export function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("c") ?? "";
  const target = getBySlug(slug) ? `/roadmaps/${slug}` : "/roadmaps";
  // Relative Location, so the redirect stays on the public domain behind a reverse proxy.
  return new Response(null, { status: 308, headers: { Location: target } });
}
