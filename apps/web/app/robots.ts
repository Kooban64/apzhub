import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: "https://apzhub.com/sitemap.xml",
    host: "https://apzhub.com",
  };
}
