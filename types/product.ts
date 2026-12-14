import type { KurusAmount, PublicStockStatus } from "@/types/common";

export interface Category {
  slug: string;
  name: string;
  description: string;
}

/**
 * Vitrinde gösterilen ürün modeli.
 * Güvenlik: alış maliyeti, gerçek stok adedi ve tedarikçi bilgisi bu modelde YOKTUR.
 */
export interface Product {
  id: string;
  slug: string;
  code: string;
  name: string;
  categorySlug: string;
  brand?: string;
  widthCm: number;
  lengthCm: number;
  color: string;
  /** Demo görseli çizmek için kullanılan renk (hex). */
  tone: string;
  pattern?: string;
  material: string;
  description: string;
  priceKurus: KurusAmount;
  salePriceKurus?: KurusAmount;
  stockStatus: PublicStockStatus;
  /** Gerçek görsel URL'leri. Boşsa yer tutucu çizilir. */
  images: string[];
}

export type ProductSort = "yeni" | "cok-satan" | "fiyat-artan" | "fiyat-azalan";

export interface ProductFilters {
  q?: string;
  kategori?: string;
  renk?: string;
  sirala?: ProductSort;
}
