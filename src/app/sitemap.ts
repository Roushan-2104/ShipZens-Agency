import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://shipzens.com", changeFrequency: "monthly", priority: 1 },
    { url: "https://shipzens.com/contact", changeFrequency: "yearly", priority: 0.8 },
    { url: "https://shipzens.com/privacy", changeFrequency: "yearly", priority: 0.3 },
    { url: "https://shipzens.com/terms", changeFrequency: "yearly", priority: 0.3 },
  ];
}
