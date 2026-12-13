import {
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "fs";
import os from "os";
import path from "path";
import { demoCategories, demoProducts } from "@/features/products/demo-data";
import { hashPassword } from "@/lib/password";
import { storeConfig } from "@/lib/store-config";
import type {
  AdminProduct,
  AuditLogRecord,
  ExpenseRecord,
  InventoryMovement,
  LocalStoreDatabase,
  MarketplaceConnection,
  SaleRecord,
  StaffMemberRecord,
  SupplierRecord,
} from "@/types/admin";

const IS_SERVERLESS_RUNTIME = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);
const DATA_DIR = IS_SERVERLESS_RUNTIME
  ? path.join(os.tmpdir(), "halici-data")
  : path.join(process.cwd(), ".data");
const DB_PATH = path.join(DATA_DIR, "halici-db.json");

const RACK_PREFIXES = [
  "Askı Ünitesi A",
  "Askı Ünitesi B",
  "Orta Stant S",
  "Yolluk Standı Y",
  "Depo Raf D",
];

const SUPPLIERS = [
  "Gaziantep Dokuma A.Ş.",
  "Anadolu Halı Atölyesi",
  "İpek Yolu Tekstil",
  "Merinos Toptan Dağıtım",
];

export function buildDefaultMarketplaces(): MarketplaceConnection[] {
  return [
    {
      platform: "trendyol",
      displayName: "Trendyol",
      subtitle: "Trendyol Partner Mağaza & Hızlı Halı Katalog Entegrasyonu",
      accentHex: "#f27a1a",
      sellerIdLabel: "Satıcı ID (Supplier ID)",
      apiKeyLabel: "Trendyol API Key",
      apiSecretLabel: "Trendyol API Secret",
      isConnected: false,
      isActive: false,
      storeTitle: "Halıcı Resmi Mağaza",
      sellerId: "",
      apiKey: "",
      apiSecret: "",
      commissionRatePct: 18,
      priceMarkupPct: 18,
      shippingFeeKurus: 25000,
      stockSafetyBuffer: 1,
      prepTimeDays: 2,
      shippingTemplate: "Rulo Halı Korumalı Kargo (15-30 Desi)",
      skuPrefix: "TY-",
      autoSyncStock: true,
      autoSyncPrice: true,
      onlyPublishedProducts: true,
      syncedProductCount: 0,
    },
    {
      platform: "hepsiburada",
      displayName: "Hepsiburada",
      subtitle: "Hepsiburada Merchant Ev Tekstili & Halı Mağaza Bağlantısı",
      accentHex: "#ff6000",
      sellerIdLabel: "Merchant ID (Mağaza Kodu)",
      apiKeyLabel: "Entegrasyon Kullanıcı / Servis Key",
      apiSecretLabel: "Servis Şifresi (API Secret)",
      isConnected: false,
      isActive: false,
      storeTitle: "Halıcı",
      sellerId: "",
      apiKey: "",
      apiSecret: "",
      commissionRatePct: 18,
      priceMarkupPct: 17,
      shippingFeeKurus: 25000,
      stockSafetyBuffer: 1,
      prepTimeDays: 2,
      shippingTemplate: "HepsiJET Büyük Boy / Rulo Halı",
      skuPrefix: "HB-",
      autoSyncStock: true,
      autoSyncPrice: true,
      onlyPublishedProducts: true,
      syncedProductCount: 0,
    },
    {
      platform: "n11",
      displayName: "N11",
      subtitle: "N11 Mağaza SOAP/REST Halı & Kilim Katalog Bağlantısı",
      accentHex: "#9b5de5",
      sellerIdLabel: "N11 Mağaza Kodu / Rumuz",
      apiKeyLabel: "N11 App Key",
      apiSecretLabel: "N11 App Secret",
      isConnected: false,
      isActive: false,
      storeTitle: "Halıcı Mağaza",
      sellerId: "",
      apiKey: "",
      apiSecret: "",
      commissionRatePct: 15,
      priceMarkupPct: 15,
      shippingFeeKurus: 22000,
      stockSafetyBuffer: 1,
      prepTimeDays: 2,
      shippingTemplate: "Standart Rulo Halı Teslimat Şablonu",
      skuPrefix: "N11-",
      autoSyncStock: true,
      autoSyncPrice: true,
      onlyPublishedProducts: true,
      syncedProductCount: 0,
    },
    {
      platform: "amazon_tr",
      displayName: "Amazon Türkiye",
      subtitle: "Amazon.com.tr Seller Central SP-API Halı Koleksiyonu",
      accentHex: "#ff9900",
      sellerIdLabel: "Satıcı Kimliği (Seller ID)",
      apiKeyLabel: "LWA Client ID",
      apiSecretLabel: "LWA Client Secret / Refresh Token",
      isConnected: false,
      isActive: false,
      storeTitle: "Halıcı TR",
      sellerId: "",
      apiKey: "",
      apiSecret: "",
      commissionRatePct: 15,
      priceMarkupPct: 14,
      shippingFeeKurus: 20000,
      stockSafetyBuffer: 1,
      prepTimeDays: 2,
      shippingTemplate: "Amazon Kolay Gönderi — Halı",
      skuPrefix: "AMZ-",
      autoSyncStock: true,
      autoSyncPrice: false,
      onlyPublishedProducts: true,
      syncedProductCount: 0,
    },
    {
      platform: "ciceksepeti",
      displayName: "ÇiçekSepeti",
      subtitle: "ÇiçekSepeti Ev & Yaşam Dekoratif Halı Pazaryeri",
      accentHex: "#38bdf8",
      sellerIdLabel: "Tedarikçi / Mağaza ID",
      apiKeyLabel: "API Anahtarı (x-api-key)",
      apiSecretLabel: "Entegrasyon Gizli Anahtarı",
      isConnected: false,
      isActive: false,
      storeTitle: "Halıcı Ev & Yaşam",
      sellerId: "",
      apiKey: "",
      apiSecret: "",
      commissionRatePct: 20,
      priceMarkupPct: 20,
      shippingFeeKurus: 24000,
      stockSafetyBuffer: 2,
      prepTimeDays: 3,
      shippingTemplate: "Kargo Alıcı / Satıcı Rulo Şablonu",
      skuPrefix: "CS-",
      autoSyncStock: true,
      autoSyncPrice: true,
      onlyPublishedProducts: true,
      syncedProductCount: 0,
    },
  ];
}

export function buildDefaultSuppliers(
  nowIso = new Date().toISOString()
): SupplierRecord[] {
  return [
    {
      id: "sup-1",
      name: "Gaziantep Dokuma A.Ş.",
      contactName: "Mustafa Şahin",
      phone: "+90 (342) 000 00 01",
      city: "Gaziantep",
      notes: "Salon halıları ve akrilik dokuma ana fabrika tedarikçisi.",
      isActive: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "sup-2",
      name: "Anadolu Halı Atölyesi",
      contactName: "Hasan Yıldız",
      phone: "+90 (342) 000 00 02",
      city: "Gaziantep",
      notes: "Etnik kilim ve pamuk tabanlı düz dokuma koleksiyonları.",
      isActive: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "sup-3",
      name: "İpek Yolu Tekstil",
      contactName: "Selim Karaca",
      phone: "+90 (352) 000 00 03",
      city: "Kayseri",
      notes: "Bambu-viskon parlak dokulu salon serileri.",
      isActive: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "sup-4",
      name: "Merinos Toptan Dağıtım",
      contactName: "Kemal Arslan",
      phone: "+90 (342) 000 00 04",
      city: "Gaziantep",
      notes: "Koridor yollukları ve çocuk odası antialerjik seriler.",
      isActive: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];
}

export function buildDefaultStaffMembers(nowIso = new Date().toISOString()): StaffMemberRecord[] {
  const defaultHash = hashPassword("Halici2026!Demo");
  return [
    {
      id: "staff-owner-1",
      fullName: "Mağaza Sahibi",
      email: "yonetici@halici.local",
      phone: "",
      title: "Mağaza Sahibi & Yönetici",
      role: "owner",
      isActive: true,
      passwordHash: defaultHash,
      notes: "Tam yetkili ana mağaza yöneticisi hesabı.",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "staff-seller-1",
      fullName: "Satış Personeli",
      email: "personel@halici.local",
      phone: "",
      title: "Mağaza Satış Danışmanı",
      role: "staff",
      isActive: true,
      passwordHash: defaultHash,
      notes: "POS satış, stok hareketi ve halı katalog işlemleri için yetkili personel.",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];
}

function buildInitialSeed(): LocalStoreDatabase {
  const nowIso = new Date().toISOString();
  const yesterdayIso = new Date(Date.now() - 86_400_000).toISOString();
  const threeDaysAgoIso = new Date(Date.now() - 3 * 86_400_000).toISOString();

  const products: AdminProduct[] = demoProducts.map((p, index) => {
    const num = index + 1;
    let stockQty = (num * 3) % 11;
    if (p.stockStatus === "out_of_stock") {
      stockQty = 0;
    } else if (p.stockStatus === "ask_store") {
      stockQty = 1;
    } else if (stockQty === 0) {
      stockQty = 4;
    }

    const effectiveSale = p.salePriceKurus ?? p.priceKurus;
    const costKurus = Math.round((effectiveSale * 0.58) / 1000) * 1000;
    const pileHeightMm =
      p.categorySlug === "kilim" ? 4 : p.categorySlug === "yolluk" ? 9 : 11;
    const rackGroup =
      p.categorySlug === "yolluk"
        ? RACK_PREFIXES[3]
        : RACK_PREFIXES[index % RACK_PREFIXES.length];
    const rackNo = String((index % 12) + 1).padStart(2, "0");

    return {
      id: p.id,
      slug: p.slug,
      sku: p.code.replace(/^DEMO-/, "HLC-"),
      barcode: `86900044${String(num).padStart(5, "0")}`,
      name: p.name,
      categorySlug: p.categorySlug,
      brand: p.brand ?? "Halıcı Seçki",
      widthCm: p.widthCm,
      lengthCm: p.lengthCm,
      pileHeightMm,
      material: p.material,
      color: p.color,
      tone: p.tone,
      pattern: p.pattern ?? "Modern",
      rackLocation: `${rackGroup}-${rackNo}`,
      supplierName: SUPPLIERS[index % SUPPLIERS.length] ?? "Gaziantep Dokuma A.Ş.",
      description: p.description,
      costKurus,
      priceKurus: p.priceKurus,
      salePriceKurus: p.salePriceKurus,
      stockQty,
      minStockQty: 2,
      stockStatusOverride:
        p.stockStatus === "ask_store" ? "ask_store" : undefined,
      isPublished: true,
      isFeatured: index < 8,
      isArchived: false,
      images: p.images,
      createdAt: threeDaysAgoIso,
      updatedAt: nowIso,
    };
  });

  const movements: InventoryMovement[] = products.slice(0, 8).map((p, idx) => ({
    id: `mov-seed-${idx + 1}`,
    productId: p.id,
    productName: p.name,
    productSku: p.sku,
    movementType: "purchase",
    deltaQty: p.stockQty > 0 ? p.stockQty : 2,
    previousQty: 0,
    nextQty: p.stockQty > 0 ? p.stockQty : 2,
    unitCostKurus: p.costKurus,
    note: "[Demo] Açılış stok sayımı ve ilk mal girişi",
    actorName: "Mağaza Sahibi (Demo)",
    createdAt: threeDaysAgoIso,
  }));

  const p1 = products[0]!;
  const p2 = products[1]!;
  const p7 = products[6]!;

  const sales: SaleRecord[] = [
    {
      id: "sale-seed-1",
      receiptNo: "FIS-2026-0001",
      status: "completed",
      paymentMethod: "card",
      subtotalKurus: p1.salePriceKurus ?? p1.priceKurus,
      discountKurus: 40000,
      totalKurus: (p1.salePriceKurus ?? p1.priceKurus) - 40000,
      totalCostSnapshotKurus: p1.costKurus,
      customerName: "Ahmet Yılmaz (Demo)",
      customerPhone: "",
      note: "[Demo] Salon teslimatı — saçak kontrolü yapıldı",
      soldByName: "Mağaza Sahibi (Demo)",
      items: [
        {
          id: "si-seed-1",
          productId: p1.id,
          productNameSnapshot: p1.name,
          skuSnapshot: p1.sku,
          sizeSnapshot: `${p1.widthCm} × ${p1.lengthCm} cm`,
          quantity: 1,
          unitCostSnapshotKurus: p1.costKurus,
          unitPriceSnapshotKurus: p1.salePriceKurus ?? p1.priceKurus,
          lineTotalKurus: p1.salePriceKurus ?? p1.priceKurus,
        },
      ],
      soldAt: yesterdayIso,
      updatedAt: yesterdayIso,
    },
    {
      id: "sale-seed-2",
      receiptNo: "FIS-2026-0002",
      status: "completed",
      paymentMethod: "cash",
      subtotalKurus: p2.priceKurus + (p7.salePriceKurus ?? p7.priceKurus),
      discountKurus: 0,
      totalKurus: p2.priceKurus + (p7.salePriceKurus ?? p7.priceKurus),
      totalCostSnapshotKurus: p2.costKurus + p7.costKurus,
      customerName: "Mağaza Müşterisi (Demo)",
      customerPhone: "",
      note: "[Demo] Nakit mağaza içi satış",
      soldByName: "Satış Personeli (Demo)",
      items: [
        {
          id: "si-seed-2a",
          productId: p2.id,
          productNameSnapshot: p2.name,
          skuSnapshot: p2.sku,
          sizeSnapshot: `${p2.widthCm} × ${p2.lengthCm} cm`,
          quantity: 1,
          unitCostSnapshotKurus: p2.costKurus,
          unitPriceSnapshotKurus: p2.priceKurus,
          lineTotalKurus: p2.priceKurus,
        },
        {
          id: "si-seed-2b",
          productId: p7.id,
          productNameSnapshot: p7.name,
          skuSnapshot: p7.sku,
          sizeSnapshot: `${p7.widthCm} × ${p7.lengthCm} cm`,
          quantity: 1,
          unitCostSnapshotKurus: p7.costKurus,
          unitPriceSnapshotKurus: p7.salePriceKurus ?? p7.priceKurus,
          lineTotalKurus: p7.salePriceKurus ?? p7.priceKurus,
        },
      ],
      soldAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const expenses: ExpenseRecord[] = [
    {
      id: "exp-seed-1",
      category: "Nakliye & Lojistik",
      amountKurus: 185000,
      paymentMethod: "transfer",
      expenseDate: nowIso.slice(0, 10),
      description: "[Demo] Gaziantep depo sevkiyat nakliye bedeli",
      isCancelled: false,
      createdByName: "Mağaza Sahibi (Demo)",
      createdAt: yesterdayIso,
    },
    {
      id: "exp-seed-2",
      category: "Overlok & Bakım",
      amountKurus: 65000,
      paymentMethod: "cash",
      expenseDate: nowIso.slice(0, 10),
      description: "[Demo] Yolluk kesim ve kenar overlok işçiliği",
      isCancelled: false,
      createdByName: "Mağaza Sahibi (Demo)",
      createdAt: nowIso,
    },
  ];

  const auditLogs: AuditLogRecord[] = [
    {
      id: "aud-seed-1",
      action: "SEED_INIT",
      entityType: "system",
      summary: "Yerel geliştirme mağaza veritabanı 44 demo halı ile başlatıldı.",
      actorName: "Sistem",
      createdAt: nowIso,
    },
  ];

  return {
    version: 1,
    settings: {
      storeName: storeConfig.name,
      tagline: storeConfig.tagline,
      phone: storeConfig.phone,
      whatsappNumber: storeConfig.whatsappNumber,
      address: storeConfig.address,
      mapUrl: storeConfig.mapUrl,
      mapEmbedUrl: storeConfig.mapEmbedUrl,
      instagramUrl: storeConfig.social.instagram,
      facebookUrl: storeConfig.social.facebook,
      workingHoursText: "Pazartesi – Cumartesi: 09:30 – 19:30\nPazar: Kapalı",
      stockDisplayMode: "status_only",
      isDemo: true,
      updatedAt: nowIso,
    },
    categories: demoCategories,
    products,
    movements,
    sales,
    expenses,
    marketplaces: buildDefaultMarketplaces(),
    staffMembers: buildDefaultStaffMembers(nowIso),
    suppliers: buildDefaultSuppliers(nowIso),
    auditLogs,
  };
}

const CACHE_SCHEMA_REV = 4;

interface DbMemoryCache {
  schemaRev: number;
  mtimeMs: number;
  data: LocalStoreDatabase;
}

const globalForDb = globalThis as unknown as {
  __haliciDbCache?: DbMemoryCache;
};

function tryPersistToDisk(db: LocalStoreDatabase): number {
  try {
    mkdirSync(DATA_DIR, { recursive: true });
    writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
    return statSync(DB_PATH).mtimeMs;
  } catch {
    return -1;
  }
}

function ensureHydrated(db: LocalStoreDatabase): LocalStoreDatabase {
  let mutated = false;
  if (!Array.isArray(db.marketplaces) || db.marketplaces.length === 0) {
    db.marketplaces = buildDefaultMarketplaces();
    mutated = true;
  }
  if (!Array.isArray(db.staffMembers) || db.staffMembers.length === 0) {
    db.staffMembers = buildDefaultStaffMembers();
    mutated = true;
  }
  if (!Array.isArray(db.suppliers) || db.suppliers.length === 0) {
    db.suppliers = buildDefaultSuppliers();
    mutated = true;
  }
  if (mutated) {
    tryPersistToDisk(db);
  }
  return db;
}

export function readLocalDb(): LocalStoreDatabase {
  const cached = globalForDb.__haliciDbCache;
  if (cached && cached.schemaRev === CACHE_SCHEMA_REV && cached.mtimeMs === -1) {
    return ensureHydrated(cached.data);
  }

  try {
    if (!existsSync(DB_PATH)) {
      const initial = buildInitialSeed();
      const mtimeMs = tryPersistToDisk(initial);
      globalForDb.__haliciDbCache = {
        schemaRev: CACHE_SCHEMA_REV,
        mtimeMs,
        data: initial,
      };
      return initial;
    }

    const mtimeMs = statSync(DB_PATH).mtimeMs;
    if (
      cached &&
      cached.schemaRev === CACHE_SCHEMA_REV &&
      cached.mtimeMs === mtimeMs
    ) {
      return ensureHydrated(cached.data);
    }

    const raw = readFileSync(DB_PATH, "utf8");
    const parsed = ensureHydrated(JSON.parse(raw) as LocalStoreDatabase);
    const nextMtime = statSync(DB_PATH).mtimeMs;
    globalForDb.__haliciDbCache = {
      schemaRev: CACHE_SCHEMA_REV,
      mtimeMs: nextMtime,
      data: parsed,
    };
    return parsed;
  } catch {
    const fallback = buildInitialSeed();
    const mtimeMs = tryPersistToDisk(fallback);
    globalForDb.__haliciDbCache = {
      schemaRev: CACHE_SCHEMA_REV,
      mtimeMs,
      data: fallback,
    };
    return fallback;
  }
}

export function writeLocalDb(db: LocalStoreDatabase): void {
  const mtimeMs = tryPersistToDisk(db);
  globalForDb.__haliciDbCache = {
    schemaRev: CACHE_SCHEMA_REV,
    mtimeMs,
    data: db,
  };
}

export function mutateLocalDb<T>(
  mutator: (db: LocalStoreDatabase) => T
): T {
  const db = readLocalDb();
  const result = mutator(db);
  writeLocalDb(db);
  return result;
}
