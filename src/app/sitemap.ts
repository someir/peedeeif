import type { MetadataRoute } from "next";

import { TOOLS } from "@/lib/constants";
import { siteOrigin } from "@/lib/site-origin";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  return [
    { url: origin, changeFrequency: "weekly", priority: 1 },
    { url: `${origin}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${origin}/terms`, changeFrequency: "yearly", priority: 0.3 },
    ...TOOLS.map((tool) => ({
      url: `${origin}${tool.href}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
