import { requireAdminUser, requireOwnerUser } from "@/features/auth/session";
import { readLocalDb } from "@/lib/local-db";
import type {
  AdminProduct,
  InventoryMovement,
  PaymentMethod,
  SaleRecord,
} from "@/types/admin";

export type ReportRange = "today" | "7d" | "30d" | "all";

function getRangeCutoff(range: ReportRange): number {
  const now = new Date();
  if (range === "today") {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  }
  if (range === "7d") {
    return Date.now() - 7 * 86_400_000;
  }
  if (range === "30d") {
    return Date.now() - 30 * 86_400_000;
  }
  return 0;
}

export interface CategoryStockPoint {
  slug: string;
  name: string;
  pieces: number;
  areaM2: number;
}

export interface DailySalesPoint {
  dateKey: string;
  label: string;
  soldCount: number;
  revenueKurus: number;
}

export interface ShopOverviewStats {
  totalActiveModels: number;
  totalStockPieces: number;
  totalStockAreaM2: number;
  healthyStockCount: number;
  publishedVitrinCount: number;
  hiddenVitrinCount: number;
  featuredVitrinCount: number;
  campaignProductCount: number;
  connectedMarketplacesCount: number;
  lowStockProducts: AdminProduct[];
  outOfStockProducts: AdminProduct[];
  recentSales: SaleRecord[];
  recentMovements: InventoryMovement[];
  categoryBreakdown: CategoryStockPoint[];
  dailySales7d: DailySalesPoint[];
  /** Yalnızca owner rolüne doldurulur */
  ownerFinancials?: {
    todayRevenueKurus: number;
    monthRevenueKurus: number;
    monthEstimatedGrossProfitKurus: number;
    totalStockCostValueKurus: number;
    totalStockRetailValueKurus: number;
    paymentBreakdown30d: Record<PaymentMethod, number>;
  };
}

export async function getShopOverviewStats(): Promise<ShopOverviewStats> {
  const user = await requireAdminUser();
  const isOwner = user.role === "owner";
  const db = readLocalDb();

  const activeProducts = db.products.filter((p) => !p.isArchived);
  let totalStockPieces = 0;
  let totalStockAreaM2 = 0;
  let totalStockCostValueKurus = 0;
  let totalStockRetailValueKurus = 0;

  for (const p of activeProducts) {
    totalStockPieces += p.stockQty;
    const areaSingleM2 = (p.widthCm * p.lengthCm) / 10_000;
    totalStockAreaM2 += areaSingleM2 * p.stockQty;
    totalStockCostValueKurus += p.costKurus * p.stockQty;
    totalStockRetailValueKurus +=
      (p.salePriceKurus ?? p.priceKurus) * p.stockQty;
  }

  const lowStockProducts = activeProducts.filter(
    (p) => p.stockQty > 0 && p.stockQty <= p.minStockQty
  );
  const outOfStockProducts = activeProducts.filter((p) => p.stockQty === 0);
  const healthyStockCount = Math.max(
    0,
    activeProducts.length - lowStockProducts.length - outOfStockProducts.length
  );

  const catNameMap = new Map(db.categories.map((c) => [c.slug, c.name]));
  const catBuckets = new Map<string, CategoryStockPoint>();
  for (const p of activeProducts) {
    const prev = catBuckets.get(p.categorySlug) ?? {
      slug: p.categorySlug,
      name: catNameMap.get(p.categorySlug) ?? p.categorySlug,
      pieces: 0,
      areaM2: 0,
    };
    prev.pieces += p.stockQty;
    prev.areaM2 += ((p.widthCm * p.lengthCm) / 10_000) * p.stockQty;
    catBuckets.set(p.categorySlug, prev);
  }
  const categoryBreakdown = Array.from(catBuckets.values())
    .map((c) => ({ ...c, areaM2: Math.round(c.areaM2 * 10) / 10 }))
    .sort((a, b) => b.pieces - a.pieces);

  const todayCutoff = getRangeCutoff("today");
  const monthCutoff = getRangeCutoff("30d");

  const completedSales = db.sales.filter((s) => s.status === "completed");
  let todayRevenueKurus = 0;
  let monthRevenueKurus = 0;
  let monthCostKurus = 0;
  const paymentBreakdown30d: Record<PaymentMethod, number> = {
    cash: 0,
    card: 0,
    transfer: 0,
    other: 0,
  };

  // Son 7 gün grafik noktaları
  const dailyMap = new Map<string, DailySalesPoint>();
  const dayFormatter = new Intl.DateTimeFormat("tr-TR", { weekday: "short" });
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86_400_000);
    const key = d.toISOString().slice(0, 10);
    dailyMap.set(key, {
      dateKey: key,
      label: dayFormatter.format(d),
      soldCount: 0,
      revenueKurus: 0,
    });
  }

  for (const s of completedSales) {
    const t = new Date(s.soldAt).getTime();
    if (t >= todayCutoff) {
      todayRevenueKurus += s.totalKurus;
    }
    if (t >= monthCutoff) {
      monthRevenueKurus += s.totalKurus;
      monthCostKurus += s.totalCostSnapshotKurus;
      paymentBreakdown30d[s.paymentMethod] += s.totalKurus;
    }
    const dayKey = new Date(s.soldAt).toISOString().slice(0, 10);
    const pt = dailyMap.get(dayKey);
    if (pt) {
      pt.soldCount += s.items.reduce((acc, it) => acc + it.quantity, 0);
      if (isOwner) {
        pt.revenueKurus += s.totalKurus;
      }
    }
  }
  const dailySales7d = Array.from(dailyMap.values());

  return {
    totalActiveModels: activeProducts.length,
    totalStockPieces,
    totalStockAreaM2: Math.round(totalStockAreaM2 * 10) / 10,
    healthyStockCount,
    publishedVitrinCount: activeProducts.filter((p) => p.isPublished).length,
    hiddenVitrinCount: activeProducts.filter((p) => !p.isPublished).length,
    featuredVitrinCount: activeProducts.filter(
      (p) => p.isPublished && p.isFeatured
    ).length,
    campaignProductCount: activeProducts.filter(
      (p) =>
        p.salePriceKurus !== undefined && p.salePriceKurus < p.priceKurus
    ).length,
    connectedMarketplacesCount: (db.marketplaces ?? []).filter(
      (m) => m.isConnected
    ).length,
    lowStockProducts: lowStockProducts.map((p) =>
      isOwner ? p : { ...p, costKurus: 0 }
    ),
    outOfStockProducts: outOfStockProducts.map((p) =>
      isOwner ? p : { ...p, costKurus: 0 }
    ),
    recentSales: db.sales.slice(0, 5).map((s) =>
      isOwner
        ? s
        : {
            ...s,
            totalCostSnapshotKurus: 0,
            items: s.items.map((it) => ({ ...it, unitCostSnapshotKurus: 0 })),
          }
    ),
    recentMovements: db.movements
      .slice(0, 6)
      .map((m) => (isOwner ? m : { ...m, unitCostKurus: undefined })),
    categoryBreakdown,
    dailySales7d,
    ownerFinancials: isOwner
      ? {
          todayRevenueKurus,
          monthRevenueKurus,
          monthEstimatedGrossProfitKurus: monthRevenueKurus - monthCostKurus,
          totalStockCostValueKurus,
          totalStockRetailValueKurus,
          paymentBreakdown30d,
        }
      : undefined,
  };
}

export interface FinancialReportData {
  range: ReportRange;
  completedSaleCount: number;
  returnedOrCancelledCount: number;
  returnedOrCancelledTotalKurus: number;
  netRevenueKurus: number;
  averageSaleKurus: number;
  soldCarpetCount: number;
  recordedCogsKurus: number;
  estimatedGrossProfitKurus: number;
  totalExpensesKurus: number;
  estimatedNetOperatingKurus: number;
  stockCostValueKurus: number;
  stockRetailValueKurus: number;
  paymentBreakdown: Record<PaymentMethod, number>;
}

export async function getFinancialReport(
  range: ReportRange = "30d"
): Promise<FinancialReportData> {
  await requireOwnerUser();
  const db = readLocalDb();
  const cutoff = getRangeCutoff(range);

  const salesInRange = db.sales.filter(
    (s) => new Date(s.soldAt).getTime() >= cutoff
  );

  const paymentBreakdown: Record<PaymentMethod, number> = {
    cash: 0,
    card: 0,
    transfer: 0,
    other: 0,
  };

  let completedSaleCount = 0;
  let returnedOrCancelledCount = 0;
  let returnedOrCancelledTotalKurus = 0;
  let netRevenueKurus = 0;
  let soldCarpetCount = 0;
  let recordedCogsKurus = 0;

  for (const s of salesInRange) {
    if (s.status === "completed") {
      completedSaleCount += 1;
      netRevenueKurus += s.totalKurus;
      recordedCogsKurus += s.totalCostSnapshotKurus;
      paymentBreakdown[s.paymentMethod] += s.totalKurus;
      for (const it of s.items) {
        soldCarpetCount += it.quantity;
      }
    } else {
      returnedOrCancelledCount += 1;
      returnedOrCancelledTotalKurus += s.totalKurus;
    }
  }

  const expensesInRange = db.expenses.filter((e) => {
    if (e.isCancelled) return false;
    if (cutoff === 0) return true;
    const expTime = new Date(`${e.expenseDate}T23:59:59`).getTime();
    return expTime >= cutoff;
  });

  const totalExpensesKurus = expensesInRange.reduce(
    (acc, e) => acc + e.amountKurus,
    0
  );

  let stockCostValueKurus = 0;
  let stockRetailValueKurus = 0;
  for (const p of db.products.filter((pr) => !pr.isArchived)) {
    stockCostValueKurus += p.costKurus * p.stockQty;
    stockRetailValueKurus += (p.salePriceKurus ?? p.priceKurus) * p.stockQty;
  }

  const estimatedGrossProfitKurus = netRevenueKurus - recordedCogsKurus;

  return {
    range,
    completedSaleCount,
    returnedOrCancelledCount,
    returnedOrCancelledTotalKurus,
    netRevenueKurus,
    averageSaleKurus:
      completedSaleCount > 0
        ? Math.round(netRevenueKurus / completedSaleCount)
        : 0,
    soldCarpetCount,
    recordedCogsKurus,
    estimatedGrossProfitKurus,
    totalExpensesKurus,
    estimatedNetOperatingKurus: estimatedGrossProfitKurus - totalExpensesKurus,
    stockCostValueKurus,
    stockRetailValueKurus,
    paymentBreakdown,
  };
}
