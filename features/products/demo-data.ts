import type { PublicStockStatus } from "@/types/common";
import type { Category, Product } from "@/types/product";

/**
 * DEMO VERİ — gerçek mağaza ürünleri DEĞİLDİR.
 * Görseller geçici olarak /public/images/demo-halilar/ altındaki örnek fotoğraflardan okunur.
 * Aşama 3'te Supabase veritabanı ve Supabase Storage'dan okunacak ve bu dosya kaldırılacaktır.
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
    description: "Düz dokuma ve etnik desenli kilimler.",
  },
];

interface DemoSeed {
  num: number;
  slug: string;
  name: string;
  categorySlug: string;
  widthCm: number;
  lengthCm: number;
  color: string;
  tone: string;
  pattern: string;
  material: string;
  priceKurus: number;
  salePriceKurus?: number;
  stockStatus?: PublicStockStatus;
}

const DEMO_DESCRIPTION =
  "Demo ürün açıklaması. Gerçek ürün bilgileri yönetim panelinden girildiğinde burada görünecektir.";

function buildDemoProduct(item: DemoSeed): Product {
  const padded = String(item.num).padStart(2, "0");
  const codeNum = String(item.num).padStart(3, "0");
  return {
    id: `demo-${item.num}`,
    slug: item.slug,
    code: `DEMO-${codeNum}`,
    name: item.name,
    categorySlug: item.categorySlug,
    widthCm: item.widthCm,
    lengthCm: item.lengthCm,
    color: item.color,
    tone: item.tone,
    pattern: item.pattern,
    material: item.material,
    description: DEMO_DESCRIPTION,
    priceKurus: item.priceKurus,
    salePriceKurus: item.salePriceKurus,
    stockStatus: item.stockStatus ?? "in_stock",
    images: [`/images/demo-halilar/hali-${padded}.png`],
  };
}

const demoSeeds: DemoSeed[] = [
  { num: 1, slug: "demo-klasik-bordo-salon-halisi", name: "Klasik Bordo Madalyon Salon Halısı", categorySlug: "salon-halilari", widthCm: 200, lengthCm: 300, color: "Bordo", tone: "#7a2e2e", pattern: "Klasik Madalyon", material: "Akrilik", priceKurus: 1250000, salePriceKurus: 1090000 },
  { num: 2, slug: "demo-modern-gri-salon-halisi", name: "Eskitme Gri Madalyon Salon Halısı", categorySlug: "salon-halilari", widthCm: 160, lengthCm: 230, color: "Gri", tone: "#8b8f94", pattern: "Eskitme Klasik", material: "Polipropilen", priceKurus: 780000 },
  { num: 3, slug: "demo-krem-yolluk", name: "Krem Bohem Desenli Yolluk", categorySlug: "yolluk", widthCm: 80, lengthCm: 300, color: "Krem", tone: "#d9c7a8", pattern: "Bohem Geometrik", material: "Pamuk karışımı", priceKurus: 420000, stockStatus: "ask_store" },
  { num: 4, slug: "demo-mavi-cocuk-halisi", name: "Mavi Geometrik Çocuk Odası Halısı", categorySlug: "cocuk-odasi", widthCm: 120, lengthCm: 170, color: "Mavi", tone: "#4a7a9b", pattern: "Geometrik", material: "Polyester", priceKurus: 310000, stockStatus: "out_of_stock" },
  { num: 5, slug: "demo-kirmizi-kilim", name: "Krem & Kiremit Çizgili Kilim", categorySlug: "kilim", widthCm: 150, lengthCm: 220, color: "Kırmızı", tone: "#a8392b", pattern: "Geleneksel Çizgili", material: "Yün karışımı", priceKurus: 560000 },
  { num: 6, slug: "demo-gri-kemer-yolluk", name: "Modern Kemer Desenli Gri Yolluk", categorySlug: "yolluk", widthCm: 80, lengthCm: 400, color: "Gri", tone: "#7d8084", pattern: "Modern Kemer", material: "Polipropilen", priceKurus: 515000 },
  { num: 7, slug: "demo-patchwork-kilim", name: "Patchwork Etnik Desenli Kilim", categorySlug: "kilim", widthCm: 160, lengthCm: 230, color: "Çok Renkli", tone: "#5c5a57", pattern: "Patchwork", material: "Pamuk & Yün karışımı", priceKurus: 690000, salePriceKurus: 620000 },
  { num: 8, slug: "demo-antrasit-cerceveli-salon-halisi", name: "Antrasit Çerçeveli Salon Halısı", categorySlug: "salon-halilari", widthCm: 200, lengthCm: 290, color: "Antrasit", tone: "#4b4c4e", pattern: "Çerçeveli Modern", material: "Akrilik & Viskon", priceKurus: 940000 },
  { num: 9, slug: "demo-siyah-krem-baliksirti-hali", name: "Siyah & Krem Balıksırtı Çizgili Halı", categorySlug: "salon-halilari", widthCm: 160, lengthCm: 230, color: "Siyah", tone: "#2e2d2b", pattern: "Balıksırtı Geometrik", material: "Polipropilen", priceKurus: 680000 },
  { num: 10, slug: "demo-renkli-anadolu-patchwork-kilim", name: "Renkli Anadolu Patchwork Kilim", categorySlug: "kilim", widthCm: 160, lengthCm: 230, color: "Çok Renkli", tone: "#94432d", pattern: "Anadolu Patchwork", material: "Yün karışımı", priceKurus: 740000 },
  { num: 11, slug: "demo-kahve-krem-kare-cerceveli-hali", name: "Kahve & Krem Kare Çerçeveli Halı", categorySlug: "salon-halilari", widthCm: 160, lengthCm: 230, color: "Bej", tone: "#9f8c76", pattern: "Kare Patchwork", material: "Pamuk & Polyester", priceKurus: 640000 },
  { num: 12, slug: "demo-cicekli-vintage-patchwork-hali", name: "Çiçekli Vintage Patchwork Halı", categorySlug: "salon-halilari", widthCm: 180, lengthCm: 250, color: "Çok Renkli", tone: "#7d6858", pattern: "Çiçekli Patchwork", material: "Pamuk karışımı", priceKurus: 820000 },
  { num: 13, slug: "demo-etnik-geometrik-kilim", name: "Renkli Etnik Kilim Desenli Halı", categorySlug: "kilim", widthCm: 150, lengthCm: 230, color: "Çok Renkli", tone: "#9f4b37", pattern: "Etnik Geometrik", material: "Yün karışımı", priceKurus: 670000 },
  { num: 14, slug: "demo-vizon-golgeli-cerceveli-hali", name: "Vizon Gölgeli Çerçeveli Halı", categorySlug: "salon-halilari", widthCm: 160, lengthCm: 230, color: "Bej", tone: "#a3917e", pattern: "Gölgeli Çerçeve", material: "Akrilik", priceKurus: 790000 },
  { num: 15, slug: "demo-antrasit-golgeli-cerceveli-hali", name: "Antrasit Gölgeli Çerçeveli Halı", categorySlug: "salon-halilari", widthCm: 200, lengthCm: 290, color: "Antrasit", tone: "#4f5255", pattern: "Gölgeli Çerçeve", material: "Akrilik", priceKurus: 960000 },
  { num: 16, slug: "demo-kahve-bej-kirkyama-hali", name: "Kahve & Bej Geometrik Kırkyama Halı", categorySlug: "salon-halilari", widthCm: 160, lengthCm: 230, color: "Kahverengi", tone: "#6c5947", pattern: "Kırkyama Geometrik", material: "Viskon & Polyester", priceKurus: 880000 },
  { num: 17, slug: "demo-gri-tas-daire-modern-hali", name: "Gri & Taş Daire Desenli Modern Halı", categorySlug: "salon-halilari", widthCm: 200, lengthCm: 290, color: "Gri", tone: "#8d8a85", pattern: "Soyut Daire", material: "Akrilik & Bambu", priceKurus: 1050000 },
  { num: 18, slug: "demo-gold-cizgili-gri-modern-hali", name: "Gold Çizgili Gri Modern Halı", categorySlug: "salon-halilari", widthCm: 160, lengthCm: 230, color: "Gri", tone: "#787875", pattern: "Metalik Çizgi", material: "Polipropilen & Viskon", priceKurus: 890000 },
  { num: 19, slug: "demo-siyah-gumus-bordurlu-hali", name: "Siyah & Gümüş Bordürlü Klasik Halı", categorySlug: "salon-halilari", widthCm: 200, lengthCm: 300, color: "Siyah", tone: "#2c2c2c", pattern: "Çiçek Bordürlü", material: "Akrilik", priceKurus: 1120000 },
  { num: 20, slug: "demo-vizon-cift-cerceveli-yolluk", name: "Vizon Eskitme Çift Çerçeveli Yolluk", categorySlug: "yolluk", widthCm: 80, lengthCm: 300, color: "Kahverengi", tone: "#7c6757", pattern: "Eskitme Çerçeveli", material: "Polyester", priceKurus: 440000 },
  { num: 21, slug: "demo-siyah-gold-kup-modern-hali", name: "Siyah & Gold Küp Desenli Modern Halı", categorySlug: "salon-halilari", widthCm: 200, lengthCm: 290, color: "Siyah", tone: "#363330", pattern: "3D Küp", material: "Akrilik & Polyester", priceKurus: 1150000, salePriceKurus: 990000 },
  { num: 22, slug: "demo-cok-renkli-cizgili-kilim-yolluk", name: "Çok Renkli Çizgili Kilim Yolluk", categorySlug: "kilim", widthCm: 100, lengthCm: 300, color: "Gri", tone: "#686a69", pattern: "Etnik Çizgili", material: "Pamuk & Yün karışımı", priceKurus: 490000 },
  { num: 23, slug: "demo-soyut-altin-lacivert-hali", name: "Soyut Altın & Lacivert Fırça Darbeli Halı", categorySlug: "salon-halilari", widthCm: 200, lengthCm: 290, color: "Çok Renkli", tone: "#8f7c62", pattern: "Soyut Modern", material: "Viskon & Akrilik", priceKurus: 1180000 },
  { num: 24, slug: "demo-gri-eskitme-siyah-cerceveli-hali", name: "Gri Eskitme Siyah Çerçeveli Halı", categorySlug: "salon-halilari", widthCm: 160, lengthCm: 230, color: "Gri", tone: "#808284", pattern: "Çift Çerçeve", material: "Polipropilen", priceKurus: 720000 },
  { num: 25, slug: "demo-krem-kabartma-kemer-hali", name: "Krem Kabartma Kemer Desenli Halı", categorySlug: "salon-halilari", widthCm: 200, lengthCm: 290, color: "Krem", tone: "#e3d6c5", pattern: "Kabartma Kemer", material: "Pamuk & Akrilik", priceKurus: 980000 },
  { num: 26, slug: "demo-kahve-mandala-madalyon-hali", name: "Kahve Mandala Madalyon Halı", categorySlug: "salon-halilari", widthCm: 160, lengthCm: 230, color: "Kahverengi", tone: "#694d39", pattern: "Mandala", material: "Pamuk karışımı", priceKurus: 760000 },
  { num: 27, slug: "demo-siyah-uclu-spiral-modern-hali", name: "Siyah Zemin Üçlü Spiral Modern Halı", categorySlug: "salon-halilari", widthCm: 160, lengthCm: 230, color: "Siyah", tone: "#2b2826", pattern: "Spiral", material: "Akrilik", priceKurus: 850000 },
  { num: 28, slug: "demo-tas-gri-kafes-yolluk", name: "Taş & Gri Kafes Desenli Çerçeveli Yolluk", categorySlug: "yolluk", widthCm: 80, lengthCm: 300, color: "Bej", tone: "#a3998b", pattern: "Geometrik Kafes", material: "Polipropilen", priceKurus: 460000 },
  { num: 29, slug: "demo-siyah-krem-kemer-hali", name: "Siyah & Krem Kemer Desenli Halı", categorySlug: "salon-halilari", widthCm: 160, lengthCm: 230, color: "Siyah", tone: "#3d352a", pattern: "Modern Kemer", material: "Akrilik", priceKurus: 830000 },
  { num: 30, slug: "demo-siyah-sal-desenli-hali", name: "Siyah Zemin Şal Desenli Halı", categorySlug: "salon-halilari", widthCm: 200, lengthCm: 290, color: "Siyah", tone: "#232323", pattern: "Şal Desenli", material: "Akrilik & Pamuk", priceKurus: 1090000 },
  { num: 31, slug: "demo-krem-gold-kafes-bordurlu-hali", name: "Krem & Gold Kafes Bordürlü Halı", categorySlug: "salon-halilari", widthCm: 200, lengthCm: 290, color: "Krem", tone: "#cbbca5", pattern: "Kafes Bordürlü", material: "Viskon & Polyester", priceKurus: 990000 },
  { num: 32, slug: "demo-antrasit-gumus-barok-madalyon-hali", name: "Antrasit & Gümüş Barok Madalyon Halı", categorySlug: "salon-halilari", widthCm: 200, lengthCm: 300, color: "Antrasit", tone: "#383a3c", pattern: "Barok Madalyon", material: "Akrilik & Simli İplik", priceKurus: 1290000 },
  { num: 33, slug: "demo-lacivert-murdum-soyut-hali", name: "Lacivert & Mürdüm Soyut Yarım Daire Halı", categorySlug: "salon-halilari", widthCm: 200, lengthCm: 290, color: "Lacivert", tone: "#414a5b", pattern: "Soyut Geometrik", material: "Viskon & Akrilik", priceKurus: 1140000 },
  { num: 34, slug: "demo-buz-mavisi-gold-soyut-hali", name: "Buz Mavisi & Gold Soyut Modern Halı", categorySlug: "salon-halilari", widthCm: 200, lengthCm: 290, color: "Mavi", tone: "#7c91a3", pattern: "Soyut Geometrik", material: "Viskon & Akrilik", priceKurus: 1140000, salePriceKurus: 1020000 },
  { num: 35, slug: "demo-antrasit-turuncu-eskitme-hali", name: "Antrasit & Turuncu Eskitme Klasik Halı", categorySlug: "salon-halilari", widthCm: 160, lengthCm: 230, color: "Antrasit", tone: "#5b554e", pattern: "Eskitme Klasik", material: "Polipropilen", priceKurus: 860000 },
  { num: 36, slug: "demo-krem-pastel-eskitme-vintage-hali", name: "Krem & Pastel Eskitme Vintage Halı", categorySlug: "salon-halilari", widthCm: 200, lengthCm: 290, color: "Krem", tone: "#cbc3b9", pattern: "Eskitme Vintage", material: "Pamuk & Polyester", priceKurus: 930000 },
  { num: 37, slug: "demo-beyaz-altin-klasik-madalyon-hali", name: "Beyaz & Altın Klasik Madalyon Halı", categorySlug: "salon-halilari", widthCm: 200, lengthCm: 300, color: "Krem", tone: "#d9ceae", pattern: "Altın Madalyon", material: "Akrilik & Bambu", priceKurus: 1320000 },
  { num: 38, slug: "demo-krem-kahve-klasik-madalyon-hali", name: "Krem & Kahve Klasik Madalyon Halı", categorySlug: "salon-halilari", widthCm: 200, lengthCm: 300, color: "Bej", tone: "#bfa88a", pattern: "Klasik Madalyon", material: "Akrilik", priceKurus: 1280000 },
  { num: 39, slug: "demo-vizon-dokulu-cerceveli-yolluk", name: "Vizon Dokulu Çerçeveli Yolluk", categorySlug: "yolluk", widthCm: 80, lengthCm: 300, color: "Bej", tone: "#9f9486", pattern: "Çerçeveli Dokulu", material: "Polipropilen", priceKurus: 430000 },
  { num: 40, slug: "demo-bej-kabartma-kemer-yolluk", name: "Bej Kabartma Kemer Desenli Yolluk", categorySlug: "yolluk", widthCm: 100, lengthCm: 300, color: "Bej", tone: "#c9baa9", pattern: "Kabartma Kemer", material: "Pamuk & Akrilik", priceKurus: 520000, stockStatus: "ask_store" },
  { num: 41, slug: "demo-gri-gold-cizgili-soyut-hali", name: "Gri & Gold Çizgili Soyut Halı", categorySlug: "salon-halilari", widthCm: 160, lengthCm: 230, color: "Gri", tone: "#86847f", pattern: "Metalik Çizgi", material: "Polipropilen & Viskon", priceKurus: 890000 },
  { num: 42, slug: "demo-pastel-mavi-hardal-dalga-hali", name: "Pastel Mavi & Hardal Organik Dalga Halı", categorySlug: "cocuk-odasi", widthCm: 140, lengthCm: 200, color: "Mavi", tone: "#aeb5ba", pattern: "Organik Dalga", material: "Pamuk & Polyester", priceKurus: 470000 },
  { num: 43, slug: "demo-bej-vizon-hasir-cerceveli-yolluk", name: "Bej & Vizon Minimalist Hasır Çerçeveli Yolluk", categorySlug: "yolluk", widthCm: 80, lengthCm: 300, color: "Bej", tone: "#c1b29f", pattern: "Minimalist Çerçeve", material: "Jüt & Polipropilen", priceKurus: 450000 },
  { num: 44, slug: "demo-siyah-beyaz-mermer-doku-hali", name: "Siyah & Beyaz Mermer Doku Çerçeveli Halı", categorySlug: "salon-halilari", widthCm: 160, lengthCm: 230, color: "Çok Renkli", tone: "#9b938b", pattern: "Mermer Doku", material: "Polyester", priceKurus: 770000 },
];

export const demoProducts: Product[] = demoSeeds.map(buildDemoProduct);
