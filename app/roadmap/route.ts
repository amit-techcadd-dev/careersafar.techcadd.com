import { NextResponse, type NextRequest } from "next/server";
import { getBySlug } from "@/lib/roadmaps";

/** Old-style links (`/roadmap?c=<slug>`) redirect to `/roadmaps/<slug>` without the query string. */
export function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("c") ?? "";
  const target = getBySlug(slug) ? `/roadmaps/${slug}` : "/roadmaps";
  return NextResponse.redirect(new URL(target, request.url), 308);
}
