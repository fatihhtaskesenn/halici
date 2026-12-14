"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminUser } from "@/features/auth/session";
import { tlToKurus } from "@/lib/format";
import { mutateLocalDb, readLocalDb } from "@/lib/local-db";
import type { SaleItemSnapshot, SaleRecord } from "@/types/admin";

const cartItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(1000),
  unitPriceTl: z.number().min(0).max(10_000_000),
});

const saleInputSchema = z.object({
  items: z.array(cartItemSchema).min(1, "Satış sepetine en az bir halı ekleyin."),
  discountTl: z.number().min(0).max(10_000_000),
  paymentMethod: z.enum(["cash", "card", "transfer", "other"]),
  customerName: z.string().trim().max(100),
  customerPhone: z.string().trim().max(40),
  note: z.string().trim().max(300),
});

export interface CompleteSaleInput {
  items: { productId: string; quantity: number; unitPriceTl: number }[];
  discountTl: number;
  paymentMethod: "cash" | "card" | "transfer" | "other";
  customerName: string;
  customerPhone: string;
  note: string;
}

export interface SaleActionResult {
  ok: boolean;
  message: string;
  saleId?: string;
  receiptNo?: string;
}

export async function completeStoreSaleAction(
  input: CompleteSaleInput
): Promise<SaleActionResult> {
  const user = await requireAdminUser();

  const parsed = saleInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Satış bilgileri geçersiz.",
    };
  }

  const data = parsed.data;
  const nowIso = new Date().toISOString();

  const res = mutateLocalDb<SaleActionResult>((db) => {
    // Aynı ürün sepette birden fazla kez varsa birleştir
    const qtyByProduct = new Map<string, number>();
    for (const item of data.items) {
      qtyByProduct.set(
        item.productId,
        (qtyByProduct.get(item.productId) ?? 0) + item.quantity
      );
    }

    // Atomik stok yeterlilik kontrolü
    for (const [productId, totalWanted] of qtyByProduct.entries()) {
      const product = db.products.find((p) => p.id === productId && !p.isArchived);
      if (!product) {
        return { ok: false, message: "Sepetteki ürünlerden biri bulunamadı." };
      }
      if (product.stockQty < totalWanted) {
        return {
          ok: false,
          message: `"${product.name}" (${product.sku}) için stok yetersiz! Mevcut: ${product.stockQty} adet, istenen: ${totalWanted} adet.`,
        };
      }
    }

    const snapshots: SaleItemSnapshot[] = [];
    let subtotalKurus = 0;
    let totalCostSnapshotKurus = 0;

    for (const item of data.items) {
      const product = db.products.find((p) => p.id === item.productId)!;
      const unitPriceKurus = tlToKurus(item.unitPriceTl);
      const lineTotalKurus = unitPriceKurus * item.quantity;
      subtotalKurus += lineTotalKurus;
      totalCostSnapshotKurus += product.costKurus * item.quantity;

      snapshots.push({
        id: `si-${crypto.randomUUID()}`,
        productId: product.id,
        productNameSnapshot: product.name,
        skuSnapshot: product.sku,
        sizeSnapshot: `${product.widthCm} × ${product.lengthCm} cm`,
        quantity: item.quantity,
        unitCostSnapshotKurus: product.costKurus,
        unitPriceSnapshotKurus: unitPriceKurus,
        lineTotalKurus,
      });
    }

    const discountKurus = tlToKurus(data.discountTl);
    if (discountKurus > subtotalKurus) {
      return {
        ok: false,
        message: "İndirim tutarı ara toplamdan büyük olamaz.",
      };
    }

    const totalKurus = subtotalKurus - discountKurus;
    const nextSeq = db.sales.length + 1;
    const year = new Date().getFullYear();
    const receiptNo = `FIS-${year}-${String(nextSeq).padStart(4, "0")}`;
    const saleId = `sale-${crypto.randomUUID()}`;

    // Stokları düş ve hareket kayıtlarını oluştur
    for (const snap of snapshots) {
      const product = db.products.find((p) => p.id === snap.productId)!;
      const prev = product.stockQty;
      const next = prev - snap.quantity;
      product.stockQty = next;
      product.updatedAt = nowIso;

      db.movements.unshift({
        id: `mov-${crypto.randomUUID()}`,
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        movementType: "sale",
        deltaQty: -snap.quantity,
        previousQty: prev,
        nextQty: next,
        referenceSaleId: saleId,
        note: `Satış fişi: ${receiptNo}`,
        actorName: user.fullName,
        createdAt: nowIso,
      });
    }

    const newSale: SaleRecord = {
      id: saleId,
      receiptNo,
      status: "completed",
      paymentMethod: data.paymentMethod,
      subtotalKurus,
      discountKurus,
      totalKurus,
      totalCostSnapshotKurus,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      note: data.note,
      soldByName: user.fullName,
      items: snapshots,
      soldAt: nowIso,
      updatedAt: nowIso,
    };

    db.sales.unshift(newSale);

    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "SALE_COMPLETE",
      entityType: "sale",
      entityId: saleId,
      summary: `${receiptNo} tamamlandı (${snapshots.length} kalem).`,
      actorName: user.fullName,
      createdAt: nowIso,
    });

    return {
      ok: true,
      message: `Satış tamamlandı (${receiptNo}). Stoktan otomatik düşüldü.`,
      saleId,
      receiptNo,
    };
  });

  if (res.ok) {
    revalidatePath("/");
    revalidatePath("/urunler");
    revalidatePath("/cok-satanlar");
    revalidatePath("/admin");
    revalidatePath("/admin/satislar");
    revalidatePath("/admin/stok");
    revalidatePath("/admin/urunler");
    revalidatePath("/admin/vitrin");
    revalidatePath("/admin/finans");
  }

  return res;
}

export async function cancelOrReturnSaleAction(formData: FormData) {
  const user = await requireAdminUser();
  const saleId = String(formData.get("saleId") ?? "");
  const nextStatus =
    formData.get("nextStatus") === "cancelled" ? "cancelled" : "returned";
  const reason =
    String(formData.get("reason") ?? "").trim() ||
    (nextStatus === "returned" ? "Müşteri iadesi" : "Satış iptali");

  if (!saleId) return;
  const nowIso = new Date().toISOString();

  mutateLocalDb((db) => {
    const sale = db.sales.find((s) => s.id === saleId);
    if (!sale || sale.status !== "completed") return;

    sale.status = nextStatus;
    sale.cancelledReason = reason.slice(0, 200);
    sale.updatedAt = nowIso;

    // İade/iptal edilen ürünlerin stoklarını kontrollü biçimde geri ekle
    for (const item of sale.items) {
      const product = db.products.find((p) => p.id === item.productId);
      if (!product) continue;
      const prev = product.stockQty;
      const next = prev + item.quantity;
      product.stockQty = next;
      product.updatedAt = nowIso;

      db.movements.unshift({
        id: `mov-${crypto.randomUUID()}`,
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        movementType: "return",
        deltaQty: item.quantity,
        previousQty: prev,
        nextQty: next,
        referenceSaleId: sale.id,
        note: `${sale.receiptNo} ${
          nextStatus === "returned" ? "iade" : "iptal"
        }: ${sale.cancelledReason}`,
        actorName: user.fullName,
        createdAt: nowIso,
      });
    }

    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: nextStatus === "returned" ? "SALE_RETURN" : "SALE_CANCEL",
      entityType: "sale",
      entityId: sale.id,
      summary: `${sale.receiptNo} ${
        nextStatus === "returned" ? "iade alındı" : "iptal edildi"
      }; stok geri eklendi.`,
      actorName: user.fullName,
      createdAt: nowIso,
    });
  });

  revalidatePath("/");
  revalidatePath("/urunler");
  revalidatePath("/admin");
  revalidatePath("/admin/satislar");
  revalidatePath(`/admin/satislar/${saleId}`);
  revalidatePath("/admin/stok");
  revalidatePath("/admin/urunler");
  revalidatePath("/admin/vitrin");
  revalidatePath("/admin/finans");
}

const saleMetaSchema = z.object({
  saleId: z.string().min(1),
  customerName: z.string().trim().max(100),
  customerPhone: z.string().trim().max(40),
  note: z.string().trim().max(300),
  paymentMethod: z.enum(["cash", "card", "transfer", "other"]),
});

/**
 * Satış fişinin yalnızca müşteri / not / ödeme yöntemi bilgilerini günceller.
 * Tutar, kalem ve maliyet snapshot'ları finansal bütünlük için değiştirilemez;
 * hatalı tutar için iade/iptal yapıp yeni satış girilmelidir.
 */
export async function updateSaleMetaAction(
  _prev: { ok: boolean; message: string },
  formData: FormData
): Promise<{ ok: boolean; message: string }> {
  const user = await requireAdminUser();
  const parsed = saleMetaSchema.safeParse({
    saleId: formData.get("saleId") ?? "",
    customerName: formData.get("customerName") ?? "",
    customerPhone: formData.get("customerPhone") ?? "",
    note: formData.get("note") ?? "",
    paymentMethod: formData.get("paymentMethod") ?? "cash",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Fiş bilgileri geçersiz.",
    };
  }

  const data = parsed.data;
  const nowIso = new Date().toISOString();

  const res = mutateLocalDb((db) => {
    const sale = db.sales.find((s) => s.id === data.saleId);
    if (!sale) return { ok: false, message: "Satış kaydı bulunamadı." };

    sale.customerName = data.customerName;
    sale.customerPhone = data.customerPhone;
    sale.note = data.note;
    sale.paymentMethod = data.paymentMethod;
    sale.updatedAt = nowIso;

    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "SALE_META_UPDATE",
      entityType: "sale",
      entityId: sale.id,
      summary: `${sale.receiptNo} müşteri/ödeme bilgileri güncellendi.`,
      actorName: user.fullName,
      createdAt: nowIso,
    });

    return { ok: true, message: `${sale.receiptNo} bilgileri güncellendi.` };
  });

  if (res.ok) {
    revalidatePath("/admin/satislar");
    revalidatePath(`/admin/satislar/${data.saleId}`);
    revalidatePath("/admin/finans");
    revalidatePath("/admin");
  }
  return res;
}

function sanitizeSaleForRole(sale: SaleRecord, isOwner: boolean): SaleRecord {
  if (isOwner) return sale;
  return {
    ...sale,
    totalCostSnapshotKurus: 0,
    items: sale.items.map((it) => ({ ...it, unitCostSnapshotKurus: 0 })),
  };
}

export async function getAdminSales(): Promise<SaleRecord[]> {
  const user = await requireAdminUser();
  const isOwner = user.role === "owner";
  return readLocalDb().sales.map((s) => sanitizeSaleForRole(s, isOwner));
}

export async function getAdminSaleById(
  id: string
): Promise<SaleRecord | undefined> {
  const user = await requireAdminUser();
  const isOwner = user.role === "owner";
  const found = readLocalDb().sales.find((s) => s.id === id);
  return found ? sanitizeSaleForRole(found, isOwner) : undefined;
}
