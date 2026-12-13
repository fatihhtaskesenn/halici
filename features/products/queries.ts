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
