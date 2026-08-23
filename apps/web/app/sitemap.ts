import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://apzhub.com",
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: "https://apzhub.com/products",
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: "https://apzhub.com/products/apzprd",
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: "https://apzhub.com/products/apzqep",
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: "https://apzhub.com/products/apzpen",
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: "https://apzhub.com/marketplace",
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: "https://apzhub.com/pricing",
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];
}
