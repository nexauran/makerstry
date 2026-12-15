import type { MetadataRoute } from "next";
import { getIdeas, getProducts, getReels } from "@/sanity/lib/queries";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || "https://makersark.in";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = [
    "",
    "/shop",
    "/discover",
    "/about",
    "/contact",
    "/become-a-creator",
    "/privacy",
    "/terms",
  ];

  const staticEntries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" || path === "/shop" ? "daily" : "weekly",
    priority: path === "" ? 1.0 : path === "/shop" || path === "/discover" ? 0.9 : 0.7,
  }));

  const [products, reels, ideas] = await Promise.all([
    getProducts().catch(() => []),
    getReels().catch(() => []),
    getIdeas().catch(() => []),
  ]);

  const productEntries: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${SITE_URL}/shop/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const discoverEntries: MetadataRoute.Sitemap = [...reels, ...ideas].map(
    (item) => ({
      url: `${SITE_URL}/discover/${item.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.75,
    })
  );

  return [...staticEntries, ...productEntries, ...discoverEntries];
}
