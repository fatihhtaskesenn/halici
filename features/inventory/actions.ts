"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminUser } from "@/features/auth/session";
import { tlToKurus } from "@/lib/format";
import { mutateLocalDb, readLocalDb } from "@/lib/local-db";
import type { InventoryMovement } from "@/types/admin";

const movementSchema = z.object({
  productId: z.string().trim().min(1, "Halı seçimi zorunludur."),
  movementType: z.enum(["purchase", "adjustment", "return", "damage"]),
  quantity: z.coerce
    .number()
    .int()
    .min(-10_000)
    .max(10_000)
    .refine((n) => n !== 0, "Değişim miktarı 0 olamaz."),
  unitCostTl: z.string().trim(),
  note: z.string().trim().min(2, "Kısa bir açıklama girin.").max(240),
});

export interface InventoryActionResult {
  ok: boolean;
  message: string;
}

export async function recordInventoryMovementAction(
  _prev: InventoryActionResult,
  formData: FormData
): Promise<InventoryActionResult> {
  const user = await requireAdminUser();
  const isOwner = user.role === "owner";

  const parsed = movementSchema.safeParse({
    productId: formData.get("productId") ?? "",
    movementType: formData.get("movementType") ?? "purchase",
    quantity: formData.get("quantity") ?? 0,
    unitCostTl: formData.get("unitCostTl") ?? "",
    note: formData.get("note") ?? "",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Stok hareketi doğrulanamadı.",
    };
  }

  const { productId, movementType, quantity, unitCostTl, note } = parsed.data;

  // Hareket türüne göre işaret doğrulaması
  let delta = quantity;
  if (movementType === "purchase" || movementType === "return") {
    delta = Math.abs(quantity);
  } else if (movementType === "damage") {
    delta = -Math.abs(quantity);
  }

  let parsedCostKurus: number | undefined;
  if (isOwner && unitCostTl !== "") {
    const num = Number(unitCostTl.replace(",", "."));
    if (!Number.isFinite(num) || num < 0) {
      return { ok: false, message: "Birim alış maliyeti geçersiz." };
    }
    parsedCostKurus = tlToKurus(num);
  }

  const nowIso = new Date().toISOString();

  const res = mutateLocalDb<InventoryActionResult>((db) => {
    const product = db.products.find((p) => p.id === productId);
    if (!product) {
      return { ok: false, message: "Seçilen halı bulunamadı." };
    }

    const previousQty = product.stockQty;
    const nextQty = previousQty + delta;

    if (nextQty < 0) {
      return {
        ok: false,
        message: `Yetersiz stok! Mevcut stok ${previousQty} adet iken ${Math.abs(delta)} adet düşülemez.`,
      };
    }

    product.stockQty = nextQty;
    if (movementType === "purchase" && parsedCostKurus !== undefined) {
      product.costKurus = parsedCostKurus;
    }
    product.updatedAt = nowIso;

    db.movements.unshift({
      id: `mov-${crypto.randomUUID()}`,
      productId: product.id,
      productName: product.name,
      productSku: product.sku,
      movementType,
      deltaQty: delta,
      previousQty,
      nextQty,
      unitCostKurus: parsedCostKurus,
      note,
      actorName: user.fullName,
      createdAt: nowIso,
    });

    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "INVENTORY_MOVEMENT",
      entityType: "product",
      entityId: product.id,
      summary: `${product.sku} stok hareketi (${delta > 0 ? `+${delta}` : delta}): ${previousQty} → ${nextQty}`,
      actorName: user.fullName,
      createdAt: nowIso,
    });

    return {
      ok: true,
      message: `${product.sku} stoku güncellendi (${previousQty} → ${nextQty} adet).`,
    };
  });

  if (res.ok) {
    revalidatePath("/");
    revalidatePath("/urunler");
    revalidatePath("/admin");
    revalidatePath("/admin/stok");
    revalidatePath("/admin/urunler");
    revalidatePath("/admin/vitrin");
    revalidatePath("/admin/satislar");
  }

  return res;
}

export async function getInventoryMovements(
  limit = 100
): Promise<InventoryMovement[]> {
  const user = await requireAdminUser();
  const isOwner = user.role === "owner";
  return readLocalDb()
    .movements.slice(0, limit)
    .map((m) => (isOwner ? m : { ...m, unitCostKurus: undefined }));
}

function revalidateInventoryPaths() {
  revalidatePath("/");
  revalidatePath("/urunler");
  revalidatePath("/admin");
  revalidatePath("/admin/stok");
  revalidatePath("/admin/urunler");
  revalidatePath("/admin/vitrin");
}

/**
 * Manuel stok hareketini geri alır. Geçmiş kayıt silinmez (izlenebilirlik);
 * bunun yerine ters yönde bir "Düzeltme" hareketi oluşturulur ve orijinal
 * hareket "geri alındı" olarak işaretlenir. Satış kaynaklı hareketler satış
 * ekranından iade/iptal ile yönetilmelidir.
 */
export async function reverseInventoryMovementAction(formData: FormData) {
  const user = await requireAdminUser();
  const movementId = String(formData.get("movementId") ?? "");
  if (!movementId) return;
  const nowIso = new Date().toISOString();

  mutateLocalDb((db) => {
    const mov = db.movements.find((m) => m.id === movementId);
    if (!mov || mov.movementType === "sale" || mov.referenceSaleId) return;
    if (mov.note.startsWith("[Geri alındı]")) return;

    const product = db.products.find((p) => p.id === mov.productId);
    if (!product) return;

    const prev = product.stockQty;
    const next = prev - mov.deltaQty;
    if (next < 0) return;

    product.stockQty = next;
    product.updatedAt = nowIso;
    mov.note = `[Geri alındı] ${mov.note}`;

    db.movements.unshift({
      id: `mov-${crypto.randomUUID()}`,
      productId: product.id,
      productName: product.name,
      productSku: product.sku,
      movementType: "adjustment",
      deltaQty: -mov.deltaQty,
      previousQty: prev,
      nextQty: next,
      note: `Hareket geri alma (${mov.deltaQty > 0 ? `+${mov.deltaQty}` : mov.deltaQty} iptal)`,
      actorName: user.fullName,
      createdAt: nowIso,
    });

    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "INVENTORY_REVERSE",
      entityType: "product",
      entityId: product.id,
      summary: `${product.sku} stok hareketi geri alındı: ${prev} → ${next}`,
      actorName: user.fullName,
      createdAt: nowIso,
    });
  });

  revalidateInventoryPaths();
}

export async function updateMovementNoteAction(formData: FormData) {
  const user = await requireAdminUser();
  const movementId = String(formData.get("movementId") ?? "");
  const note = String(formData.get("note") ?? "").trim().slice(0, 240);
  if (!movementId || note.length < 2) return;
  const nowIso = new Date().toISOString();

  mutateLocalDb((db) => {
    const mov = db.movements.find((m) => m.id === movementId);
    if (!mov) return;
    const prefix = mov.note.startsWith("[Geri alındı]") ? "[Geri alındı] " : "";
    mov.note = `${prefix}${note.replace(/^\[Geri alındı\]\s*/, "")}`;
    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "INVENTORY_NOTE_UPDATE",
      entityType: "movement",
      entityId: mov.id,
      summary: `${mov.productSku} stok hareketi açıklaması güncellendi.`,
      actorName: user.fullName,
      createdAt: nowIso,
    });
  });

  revalidatePath("/admin/stok");
}
