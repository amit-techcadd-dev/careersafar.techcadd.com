import type { MetadataRoute } from "next";
import { getAll } from "@/lib/roadmaps";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, priority: 0.8 },
    { url: `${SITE_URL}/roadmaps`, priority: 1 },
    ...getAll().map((r) => ({
      url: `${SITE_URL}/roadmaps/${r.slug}`,
      lastModified: r.lastUpdated,
      priority: 0.9,
    })),
  ];
}
