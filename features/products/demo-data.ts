import type { Category, Product } from "@/types/product";

/**
 * DEMO VERİ — gerçek mağaza ürünleri DEĞİLDİR.
 * Aşama 3'te Supabase veritabanından okunacak ve bu dosya kaldırılacaktır.
 */
export const demoCategories: Category[] = [
  {
    slug: "salon-halilari",
    name: "Salon Halıları",
    description: "Geniş yaşam alanları için büyük ölçülü halılar.",
  },
  {
    slug: "yolluk",
    name: "Yolluk ve Koridor",
    description: "Koridor ve dar alanlara uygun uzun halılar.",
  },
  {
    slug: "cocuk-odasi",
    name: "Çocuk Odası",
    description: "Çocuk odaları için yumuşak dokulu halılar.",
  },
  {
    slug: "kilim",
    name: "Kilim",
    description: "Düz dokuma kilimler.",
  },
];

export const demoProducts: Product[] = [
  {
    id: "demo-1",
    slug: "demo-klasik-bordo-salon-halisi",
    code: "DEMO-001",
    name: "Klasik Bordo Salon Halısı",
    categorySlug: "salon-halilari",
    widthCm: 200,
    lengthCm: 300,
    color: "Bordo",
    tone: "#7a2e2e",
    pattern: "Klasik",
    material: "Akrilik",
    description:
      "Demo ürün açıklaması. Gerçek ürün bilgileri yönetim panelinden girildiğinde burada görünecektir.",
    priceKurus: 1250000,
    salePriceKurus: 1090000,
    stockStatus: "in_stock",
    images: [],
  },
  {
    id: "demo-2",
    slug: "demo-modern-gri-salon-halisi",
    code: "DEMO-002",
    name: "Modern Gri Salon Halısı",
    categorySlug: "salon-halilari",
    widthCm: 160,
    lengthCm: 230,
    color: "Gri",
    tone: "#8b8f94",
    pattern: "Geometrik",
    material: "Polipropilen",
    description:
      "Demo ürün açıklaması. Gerçek ürün bilgileri yönetim panelinden girildiğinde burada görünecektir.",
    priceKurus: 780000,
    stockStatus: "in_stock",
    images: [],
  },
  {
    id: "demo-3",
    slug: "demo-krem-yolluk",
    code: "DEMO-003",
    name: "Krem Yolluk Halı",
    categorySlug: "yolluk",
    widthCm: 80,
    lengthCm: 300,
    color: "Krem",
    tone: "#d9c7a8",
    pattern: "Çizgili",
    material: "Pamuk karışımı",
    description:
      "Demo ürün açıklaması. Gerçek ürün bilgileri yönetim panelinden girildiğinde burada görünecektir.",
    priceKurus: 420000,
    stockStatus: "ask_store",
    images: [],
  },
  {
    id: "demo-4",
    slug: "demo-mavi-cocuk-halisi",
    code: "DEMO-004",
    name: "Mavi Çocuk Odası Halısı",
    categorySlug: "cocuk-odasi",
    widthCm: 120,
    lengthCm: 170,
    color: "Mavi",
    tone: "#4a7a9b",
    pattern: "Desenli",
    material: "Polyester",
    description:
      "Demo ürün açıklaması. Gerçek ürün bilgileri yönetim panelinden girildiğinde burada görünecektir.",
    priceKurus: 310000,
    stockStatus: "out_of_stock",
    images: [],
  },
  {
    id: "demo-5",
    slug: "demo-kirmizi-kilim",
    code: "DEMO-005",
    name: "Kırmızı Desenli Kilim",
    categorySlug: "kilim",
    widthCm: 150,
    lengthCm: 220,
    color: "Kırmızı",
    tone: "#a8392b",
    pattern: "Geleneksel",
    material: "Yün karışımı",
    description:
      "Demo ürün açıklaması. Gerçek ürün bilgileri yönetim panelinden girildiğinde burada görünecektir.",
    priceKurus: 560000,
    stockStatus: "in_stock",
    images: [],
  },
  {
    id: "demo-6",
    slug: "demo-yesil-yolluk",
    code: "DEMO-006",
    name: "Yeşil Koridor Yolluğu",
    categorySlug: "yolluk",
    widthCm: 80,
    lengthCm: 400,
    color: "Yeşil",
    tone: "#4f6b4a",
    material: "Polipropilen",
    description:
      "Demo ürün açıklaması. Gerçek ürün bilgileri yönetim panelinden girildiğinde burada görünecektir.",
    priceKurus: 515000,
    stockStatus: "in_stock",
    images: [],
  },
];
