import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import { demoCategories, demoProducts } from "@/features/products/demo-data";
import { storeConfig } from "@/lib/store-config";
import type {
  AdminProduct,
  AuditLogRecord,
  ExpenseRecord,
  InventoryMovement,
  LocalStoreDatabase,
  SaleRecord,
} from "@/types/admin";

const DATA_DIR = path.join(process.cwd(), ".data");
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
    auditLogs,
  };
}

export function readLocalDb(): LocalStoreDatabase {
  if (!existsSync(DB_PATH)) {
    const initial = buildInitialSeed();
    mkdirSync(DATA_DIR, { recursive: true });
    writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }

  try {
    const raw = readFileSync(DB_PATH, "utf8");
    return JSON.parse(raw) as LocalStoreDatabase;
  } catch {
    const fallback = buildInitialSeed();
    mkdirSync(DATA_DIR, { recursive: true });
    writeFileSync(DB_PATH, JSON.stringify(fallback, null, 2), "utf8");
    return fallback;
  }
}

export function writeLocalDb(db: LocalStoreDatabase): void {
  mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
}

export function mutateLocalDb<T>(
  mutator: (db: LocalStoreDatabase) => T
): T {
  const db = readLocalDb();
  const result = mutator(db);
  writeLocalDb(db);
  return result;
}
