import type { MetadataRoute } from "next";
import { getDB } from "@/lib/db";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

type SlugDoc = { slug?: string; updatedAt?: Date | string };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
  ];

  try {
    const db = await getDB();
    const [categories, products] = await Promise.all([
      db.collection("categories").find({}).toArray(),
      db.collection("products").find({ deleted: { $ne: true } }).toArray(),
    ]);

    for (const c of categories as unknown as SlugDoc[]) {
      if (c.slug) {
        entries.push({
          url: `${SITE_URL}/categories/${c.slug}`,
          changeFrequency: "daily",
          priority: 0.8,
        });
      }
    }

    for (const p of products as unknown as SlugDoc[]) {
      if (p.slug) {
        entries.push({
          url: `${SITE_URL}/products/${p.slug}`,
          lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined,
          changeFrequency: "weekly",
          priority: 0.7,
        });
      }
    }
  } catch (error) {
    console.error("Sitemap DB read failed, serving static entries only:", error);
  }

  return entries;
}