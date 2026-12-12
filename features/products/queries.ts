import { demoCategories, demoProducts } from "@/features/products/demo-data";
import type {
  Category,
  Product,
  ProductFilters,
} from "@/types/product";

/**
 * Ürün erişim katmanı. Şu an DEMO veri döner.
 * Aşama 3'te yalnızca bu dosyanın içi Supabase sorgularıyla değiştirilecek;
 * sayfalar aynı fonksiyonları kullanmaya devam edecektir.
 */

function effectivePrice(product: Product): number {
  return product.salePriceKurus ?? product.priceKurus;
}

function normalize(value: string): string {
  return value.toLocaleLowerCase("tr-TR").trim();
}

export async function getCategories(): Promise<Category[]> {
  return demoCategories;
}

export async function getCategoryBySlug(
  slug: string
): Promise<Category | undefined> {
  return demoCategories.find((category) => category.slug === slug);
}

export async function getProducts(
  filters: ProductFilters = {}
): Promise<Product[]> {
  let result = [...demoProducts];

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
  return demoProducts.find((product) => product.slug === slug);
}

export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  return demoProducts.slice(0, limit);
}

export async function getTotalProductCount(): Promise<number> {
  return demoProducts.length;
}

export async function getAvailableColors(): Promise<string[]> {
  return Array.from(new Set(demoProducts.map((p) => p.color))).sort((a, b) =>
    a.localeCompare(b, "tr-TR")
  );
}

export async function getRelatedProducts(
  product: Product,
  limit = 3
): Promise<Product[]> {
  return demoProducts
    .filter((p) => p.id !== product.id && p.categorySlug === product.categorySlug)
    .slice(0, limit);
}
