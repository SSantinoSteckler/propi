import type { MetadataRoute } from "next";
import { webOrigin } from "@/lib/seo";
export default function robots(): MetadataRoute.Robots {
  return {
    // Shareable pages (/c/, /ejemplo, /registro) stay crawlable so link previews
    // work; proxy.ts keeps them out of search results with X-Robots-Tag.
    rules: {
      userAgent: "*",
      allow: ["/", "/api/og"],
      disallow: [
        "/dashboard",
        "/onboarding",
        "/api/",
      ],
    },
    sitemap: webOrigin() + "/sitemap.xml",
  };
}
