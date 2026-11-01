import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    // The brand sheet is an internal page.
    rules: { userAgent: "*", allow: "/", disallow: "/brand" },
    sitemap: "https://shipzens.com/sitemap.xml",
  };
}
