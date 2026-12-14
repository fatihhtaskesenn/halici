import { readLocalDb } from "@/lib/local-db";
import type { AdminProduct, StockDisplayMode } from "@/types/admin";
import type { PublicStockStatus } from "@/types/common";
import type {
  Category,
  Product,
  ProductFilters,
} from "@/types/product";

/**
 * Public vitrin ürün erişim katmanı.
 * Admin panelinde yapılan fiyat, kampanya, vitrin yayınlama ve stok güncellemeleri
 * bu katman üzerinden anında public vitrine yansır.
 *
 * GÜVENLİK: Alış maliyeti (`costKurus`), gerçek stok adedi (`stockQty`),
 * raf konumu ve tedarikçi bilgileri kesinlikle public `Product` nesnesine aktarılmaz.
 */

function computePublicStockStatus(
  item: AdminProduct,
  mode: StockDisplayMode
): PublicStockStatus {
  if (item.stockStatusOverride) {
    return item.stockStatusOverride;
  }
  if (item.stockQty <= 0) {
    return "out_of_stock";
  }
  if (mode === "ask_when_low" && item.stockQty <= item.minStockQty) {
    return "ask_store";
  }
  return "in_stock";
}

function toPublicProduct(
  item: AdminProduct,
  mode: StockDisplayMode
): Product {
  return {
    id: item.id,
    slug: item.slug,
    code: item.sku,
    name: item.name,
    categorySlug: item.categorySlug,
    brand: item.brand || undefined,
    widthCm: item.widthCm,
    lengthCm: item.lengthCm,
    color: item.color,
    tone: item.tone,
    pattern: item.pattern || undefined,
    material: item.material,
    description: item.description,
    priceKurus: item.priceKurus,
    salePriceKurus: item.salePriceKurus,
    stockStatus: computePublicStockStatus(item, mode),
    images: item.images,
  };
}

function effectivePrice(product: Product): number {
  return product.salePriceKurus ?? product.priceKurus;
}

function normalize(value: string): string {
  return value.toLocaleLowerCase("tr-TR").trim();
}

function readPublishedProducts(): Product[] {
  const db = readLocalDb();
  const mode = db.settings.stockDisplayMode;
  return db.products
    .filter((p) => !p.isArchived && p.isPublished)
    .map((p) => toPublicProduct(p, mode));
}

export async function getCategories(): Promise<Category[]> {
  return readLocalDb().categories;
}

export async function getCategoryBySlug(
  slug: string
): Promise<Category | undefined> {
  return readLocalDb().categories.find((category) => category.slug === slug);
}

export async function getProducts(
  filters: ProductFilters = {}
): Promise<Product[]> {
  let result = readPublishedProducts();

  if (filters.kategori) {
    result = result.filter((p) => p.categorySlug === filters.kategori);
  }

  if (filters.renk) {
    const color = normalize(filters.renk);
    result = result.filter((p) => normalize(p.color) === color);
  }

  if (filters.q) {
    const query = normalize(filters.q);
    result = result.filter((p) =>
      [p.name, p.code, p.color, p.pattern ?? "", p.material, p.brand ?? ""].some(
        (field) => normalize(field).includes(query)
      )
    );
  }

  if (filters.sirala === "fiyat-artan") {
    result.sort((a, b) => effectivePrice(a) - effectivePrice(b));
  } else if (filters.sirala === "fiyat-azalan") {
    result.sort((a, b) => effectivePrice(b) - effectivePrice(a));
  } else if (filters.sirala === "cok-satan") {
    const db = readLocalDb();
    const soldMap = new Map<string, number>();
    for (const sale of db.sales) {
      if (sale.status !== "completed") continue;
      for (const item of sale.items) {
        soldMap.set(item.productId, (soldMap.get(item.productId) ?? 0) + item.quantity);
      }
    }
    const featuredIds = new Set(
      db.products.filter((p) => p.isFeatured).map((p) => p.id)
    );
    result.sort((a, b) => {
      const diff = (soldMap.get(b.id) ?? 0) - (soldMap.get(a.id) ?? 0);
      if (diff !== 0) return diff;
      const af = featuredIds.has(a.id) ? 1 : 0;
      const bf = featuredIds.has(b.id) ? 1 : 0;
      return bf - af;
    });
  }

  return result;
}

export async function getProductBySlug(
  slug: string
): Promise<Product | undefined> {
  return readPublishedProducts().find((product) => product.slug === slug);
}

export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  const db = readLocalDb();
  const mode = db.settings.stockDisplayMode;
  const published = db.products.filter((p) => !p.isArchived && p.isPublished);
  const featured = published.filter((p) => p.isFeatured);
  const combined =
    featured.length >= limit
      ? featured.slice(0, limit)
      : [
          ...featured,
          ...published.filter((p) => !p.isFeatured).slice(0, limit - featured.length),
        ];

  return combined.map((p) => toPublicProduct(p, mode));
}

export async function getTotalProductCount(): Promise<number> {
  return readPublishedProducts().length;
}

export async function getAvailableColors(): Promise<string[]> {
  const published = readPublishedProducts();
  return Array.from(new Set(published.map((p) => p.color))).sort((a, b) =>
    a.localeCompare(b, "tr-TR")
  );
}

export async function getRelatedProducts(
  product: Product,
  limit = 3
): Promise<Product[]> {
  return readPublishedProducts()
    .filter((p) => p.id !== product.id && p.categorySlug === product.categorySlug)
    .slice(0, limit);
}

export interface CollectionGroup {
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  coverImage: string;
  products: Product[];
}

const COLLECTION_RULES: {
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  keywords: string[];
}[] = [
  {
    slug: "klasik-madalyon",
    name: "Klasik & Madalyon",
    subtitle: "Zamansız miras",
    description:
      "Geleneksel madalyon motifleri, barok bordürler ve eskitme dokularla salonlara asalet katan özel dokumalar.",
    keywords: ["klasik", "madalyon", "barok", "bordür", "şal", "eskitme", "vintage", "çiçek"],
  },
  {
    slug: "modern-soyut",
    name: "Modern & Soyut",
    subtitle: "Çağdaş çizgiler",
    description:
      "Mermer damarlı yüzeyler, kabartma kemerler ve minimalist çerçevelerle modern yaşam alanlarına uyum sağlayan seri.",
    keywords: ["modern", "soyut", "mermer", "metalik", "minimal", "organik", "spiral", "çerçeve", "kemer", "küp"],
  },
  {
    slug: "geometrik-cizgili",
    name: "Geometrik & Çizgili",
    subtitle: "Net formlar",
    description:
      "Balıksırtı, kafes ve çizgili ritimleriyle koridorlara, çalışma odalarına ve genç mekanlara dinamizm katan halılar.",
    keywords: ["geometrik", "çizgi", "kafes", "balıksırtı"],
  },
  {
    slug: "bohem-etnik",
    name: "Bohem & Etnik",
    subtitle: "Sıcak dokular",
    description:
      "Anadolu patchwork, kırkyama ve etnik dokuma esintileriyle mekanlara doğal sıcaklık ve karakter kazandıran seçki.",
    keywords: ["bohem", "etnik", "patchwork", "kırkyama", "mandala", "geleneksel"],
  },
];

function resolveCollectionSlug(product: Product): string {
  const hay = `${product.pattern ?? ""} ${product.name}`.toLocaleLowerCase("tr-TR");
  for (const rule of COLLECTION_RULES) {
    if (rule.keywords.some((kw) => hay.includes(kw))) {
      return rule.slug;
    }
  }
  return "modern-soyut";
}

export async function getCollectionsWithProducts(): Promise<CollectionGroup[]> {
  const published = readPublishedProducts();
  const buckets = new Map<string, Product[]>(
    COLLECTION_RULES.map((r) => [r.slug, []])
  );

  for (const prod of published) {
    const slug = resolveCollectionSlug(prod);
    buckets.get(slug)?.push(prod);
  }

  return COLLECTION_RULES.map((rule) => {
    const list = buckets.get(rule.slug) ?? [];
    return {
      slug: rule.slug,
      name: rule.name,
      subtitle: rule.subtitle,
      description: rule.description,
      coverImage: list[0]?.images[0] ?? "",
      products: list,
    };
  }).filter((group) => group.products.length > 0);
}

export interface BestSellerProduct extends Product {
  soldUnits: number;
}

export async function getBestSellers(limit = 8): Promise<BestSellerProduct[]> {
  const db = readLocalDb();
  const mode = db.settings.stockDisplayMode;

  const soldByProductId = new Map<string, number>();
  for (const sale of db.sales) {
    if (sale.status !== "completed") continue;
    for (const item of sale.items) {
      soldByProductId.set(
        item.productId,
        (soldByProductId.get(item.productId) ?? 0) + item.quantity
      );
    }
  }

  const published = db.products.filter((p) => !p.isArchived && p.isPublished);

  const ranked = [...published].sort((a, b) => {
    const soldDiff =
      (soldByProductId.get(b.id) ?? 0) - (soldByProductId.get(a.id) ?? 0);
    if (soldDiff !== 0) return soldDiff;
    const aFeatured = a.isFeatured ? 1 : 0;
    const bFeatured = b.isFeatured ? 1 : 0;
    if (bFeatured !== aFeatured) return bFeatured - aFeatured;
    const aSale = a.salePriceKurus !== undefined ? 1 : 0;
    const bSale = b.salePriceKurus !== undefined ? 1 : 0;
    return bSale - aSale;
  });

  return ranked.slice(0, limit).map((item) => ({
    ...toPublicProduct(item, mode),
    soldUnits: soldByProductId.get(item.id) ?? 0,
  }));
}
