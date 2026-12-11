import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/features/products/queries";
import { getPublicEnv } from "@/lib/env";
import { storeConfig } from "@/lib/store-config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Demo içerik arama motorlarına açılmaz; boş sitemap döner.
  if (storeConfig.isDemo) return [];

  const base = (
    getPublicEnv().NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ).replace(/\/$/, "");
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories(),
  ]);

  const staticPaths = ["", "/urunler", "/magazamiz", "/iletisim", "/gizlilik"];
  return [
    ...staticPaths.map((path) => ({ url: `${base}${path}` })),
    ...categories.map((c) => ({ url: `${base}/kategori/${c.slug}` })),
    ...products.map((p) => ({ url: `${base}/urunler/${p.slug}` })),
  ];
}
