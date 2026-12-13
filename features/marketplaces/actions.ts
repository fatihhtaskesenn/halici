"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminUser, requireOwnerUser } from "@/features/auth/session";
import {
  calculateMarketplaceOffer,
  sanitizeMarketplace,
} from "@/features/marketplaces/pricing";
import { tlToKurus } from "@/lib/format";
import { mutateLocalDb, readLocalDb } from "@/lib/local-db";
import type {
  MarketplacePlatformId,
  SanitizedMarketplaceConnection,
} from "@/types/admin";

const platformEnum = z.enum([
  "trendyol",
  "hepsiburada",
  "n11",
  "amazon_tr",
  "ciceksepeti",
]);

const connectionFormSchema = z.object({
  platform: platformEnum,
  storeTitle: z.string().trim().min(2, "Mağaza adı girin.").max(80),
  sellerId: z
    .string()
    .trim()
    .min(2, "Satıcı / Mağaza ID zorunludur.")
    .max(80),
  apiKey: z.string().trim().max(200),
  apiSecret: z.string().trim().max(240),
  commissionRatePct: z.coerce.number().min(0).max(60),
  priceMarkupPct: z.coerce.number().min(-30).max(200),
  shippingFeeTl: z.coerce.number().min(0).max(50_000),
  stockSafetyBuffer: z.coerce.number().int().min(0).max(100),
  prepTimeDays: z.coerce.number().int().min(0).max(30),
  shippingTemplate: z.string().trim().max(120),
  skuPrefix: z
    .string()
    .trim()
    .max(12)
    .transform((s) => s.toUpperCase()),
  autoSyncStock: z.boolean(),
  autoSyncPrice: z.boolean(),
  onlyPublishedProducts: z.boolean(),
});

export interface MarketplaceActionResult {
  ok: boolean;
  message: string;
}

export async function getSanitizedMarketplaces(): Promise<
  SanitizedMarketplaceConnection[]
> {
  await requireAdminUser();
  const db = readLocalDb();
  return db.marketplaces.map((mp) => {
    const eligibleCount = db.products.filter(
      (p) => calculateMarketplaceOffer(p, mp).sendableStockQty > 0
    ).length;
    return {
      ...sanitizeMarketplace(mp),
      syncedProductCount: mp.isConnected ? eligibleCount : 0,
    };
  });
}

export async function saveMarketplaceConnectionAction(
  _prev: MarketplaceActionResult,
  formData: FormData
): Promise<MarketplaceActionResult> {
  const user = await requireOwnerUser();

  const parsed = connectionFormSchema.safeParse({
    platform: formData.get("platform"),
    storeTitle: formData.get("storeTitle") ?? "",
    sellerId: formData.get("sellerId") ?? "",
    apiKey: formData.get("apiKey") ?? "",
    apiSecret: formData.get("apiSecret") ?? "",
    commissionRatePct: formData.get("commissionRatePct") ?? 18,
    priceMarkupPct: formData.get("priceMarkupPct") ?? 15,
    shippingFeeTl: formData.get("shippingFeeTl") ?? 250,
    stockSafetyBuffer: formData.get("stockSafetyBuffer") ?? 1,
    prepTimeDays: formData.get("prepTimeDays") ?? 2,
    shippingTemplate: formData.get("shippingTemplate") ?? "",
    skuPrefix: formData.get("skuPrefix") ?? "",
    autoSyncStock: formData.get("autoSyncStock") === "on",
    autoSyncPrice: formData.get("autoSyncPrice") === "on",
    onlyPublishedProducts: formData.get("onlyPublishedProducts") === "on",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ??
        "Pazaryeri bağlantı bilgileri doğrulanamadı.",
    };
  }

  const data = parsed.data;
  const nowIso = new Date().toISOString();

  const res = mutateLocalDb<MarketplaceActionResult>((db) => {
    const target = db.marketplaces.find((m) => m.platform === data.platform);
    if (!target) {
      return { ok: false, message: "Pazaryeri tanımı bulunamadı." };
    }

    const nextApiKey = data.apiKey || target.apiKey;
    const nextApiSecret = data.apiSecret || target.apiSecret;

    if (!nextApiKey || !nextApiSecret) {
      return {
        ok: false,
        message: `${target.displayName} bağlantısı için API Anahtarı ve Gizli Anahtar (Secret) girilmelidir.`,
      };
    }

    target.storeTitle = data.storeTitle;
    target.sellerId = data.sellerId;
    target.apiKey = nextApiKey;
    target.apiSecret = nextApiSecret;
    target.commissionRatePct = data.commissionRatePct;
    target.priceMarkupPct = data.priceMarkupPct;
    target.shippingFeeKurus = tlToKurus(data.shippingFeeTl);
    target.stockSafetyBuffer = data.stockSafetyBuffer;
    target.prepTimeDays = data.prepTimeDays;
    target.shippingTemplate = data.shippingTemplate;
    target.skuPrefix = data.skuPrefix;
    target.autoSyncStock = data.autoSyncStock;
    target.autoSyncPrice = data.autoSyncPrice;
    target.onlyPublishedProducts = data.onlyPublishedProducts;
    target.isConnected = true;
    target.isActive = true;
    target.lastPreparedAt = nowIso;
    target.syncedProductCount = db.products.filter(
      (p) => calculateMarketplaceOffer(p, target).sendableStockQty > 0
    ).length;

    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "MARKETPLACE_CONNECT",
      entityType: "marketplace",
      entityId: target.platform,
      summary: `${target.displayName} (${target.storeTitle}) hesabı bağlandı ve kuralları güncellendi.`,
      actorName: user.fullName,
      createdAt: nowIso,
    });

    return {
      ok: true,
      message: `${target.displayName} mağaza bağlantısı ve halı fiyat/stok kuralları kaydedildi.`,
    };
  });

  if (res.ok) {
    revalidatePath("/admin/vitrin");
    revalidatePath("/admin");
  }

  return res;
}

export async function toggleMarketplaceActiveAction(formData: FormData) {
  const user = await requireOwnerUser();
  const platform = String(
    formData.get("platform") ?? ""
  ) as MarketplacePlatformId;
  const nowIso = new Date().toISOString();

  mutateLocalDb((db) => {
    const target = db.marketplaces.find((m) => m.platform === platform);
    if (!target || !target.isConnected) return;
    target.isActive = !target.isActive;
    target.lastPreparedAt = nowIso;

    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "MARKETPLACE_TOGGLE",
      entityType: "marketplace",
      entityId: target.platform,
      summary: `${target.displayName} veri aktarımı ${
        target.isActive ? "aktif edildi" : "duraklatıldı"
      }.`,
      actorName: user.fullName,
      createdAt: nowIso,
    });
  });

  revalidatePath("/admin/vitrin");
}

export async function disconnectMarketplaceAction(formData: FormData) {
  const user = await requireOwnerUser();
  const platform = String(
    formData.get("platform") ?? ""
  ) as MarketplacePlatformId;
  const nowIso = new Date().toISOString();

  mutateLocalDb((db) => {
    const target = db.marketplaces.find((m) => m.platform === platform);
    if (!target) return;
    target.isConnected = false;
    target.isActive = false;
    target.sellerId = "";
    target.apiKey = "";
    target.apiSecret = "";
    target.syncedProductCount = 0;

    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "MARKETPLACE_DISCONNECT",
      entityType: "marketplace",
      entityId: target.platform,
      summary: `${target.displayName} hesap bağlantısı kaldırıldı.`,
      actorName: user.fullName,
      createdAt: nowIso,
    });
  });

  revalidatePath("/admin/vitrin");
}
