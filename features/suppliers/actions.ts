"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminUser, requireOwnerUser } from "@/features/auth/session";
import { mutateLocalDb, readLocalDb } from "@/lib/local-db";
import type { SupplierRecord } from "@/types/admin";

const supplierSchema = z.object({
  id: z.string().trim().optional(),
  name: z
    .string()
    .trim()
    .min(2, "Tedarikçi / firma adı en az 2 karakter olmalıdır.")
    .max(100),
  contactName: z.string().trim().max(80),
  phone: z.string().trim().max(40),
  city: z.string().trim().max(60),
  notes: z.string().trim().max(240),
});

export interface SupplierActionResult {
  ok: boolean;
  message: string;
}

export interface SupplierWithProductCount extends SupplierRecord {
  productCount: number;
}

export async function getAdminSuppliers(): Promise<SupplierWithProductCount[]> {
  await requireAdminUser();
  const db = readLocalDb();
  const suppliers = Array.isArray(db.suppliers) ? db.suppliers : [];

  return suppliers.map((sup) => {
    const norm = sup.name.trim().toLocaleLowerCase("tr-TR");
    const productCount = db.products.filter(
      (p) =>
        !p.isArchived &&
        p.supplierName.trim().toLocaleLowerCase("tr-TR") === norm
    ).length;
    return { ...sup, productCount };
  });
}

export async function createSupplierAction(
  _prev: SupplierActionResult,
  formData: FormData
): Promise<SupplierActionResult> {
  const user = await requireAdminUser();
  const parsed = supplierSchema.safeParse({
    name: formData.get("name") ?? "",
    contactName: formData.get("contactName") ?? "",
    phone: formData.get("phone") ?? "",
    city: formData.get("city") ?? "",
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "Tedarikçi bilgileri geçersiz.",
    };
  }

  const data = parsed.data;
  const nowIso = new Date().toISOString();

  const res = mutateLocalDb<SupplierActionResult>((db) => {
    const exists = db.suppliers.some(
      (s) =>
        s.name.trim().toLocaleLowerCase("tr-TR") ===
        data.name.toLocaleLowerCase("tr-TR")
    );
    if (exists) {
      return {
        ok: false,
        message: `"${data.name}" adında bir tedarikçi zaten kayıtlı.`,
      };
    }

    const newSup: SupplierRecord = {
      id: `sup-${crypto.randomUUID()}`,
      name: data.name,
      contactName: data.contactName,
      phone: data.phone,
      city: data.city,
      notes: data.notes,
      isActive: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    db.suppliers.unshift(newSup);
    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "SUPPLIER_CREATE",
      entityType: "supplier",
      entityId: newSup.id,
      summary: `${newSup.name} tedarikçi kaydı oluşturuldu.`,
      actorName: user.fullName,
      createdAt: nowIso,
    });

    return { ok: true, message: `${newSup.name} tedarikçilere eklendi.` };
  });

  if (res.ok) {
    revalidatePath("/admin/stok");
    revalidatePath("/admin/urunler");
  }
  return res;
}

export async function updateSupplierAction(
  _prev: SupplierActionResult,
  formData: FormData
): Promise<SupplierActionResult> {
  const user = await requireAdminUser();
  const parsed = supplierSchema.safeParse({
    id: String(formData.get("id") ?? ""),
    name: formData.get("name") ?? "",
    contactName: formData.get("contactName") ?? "",
    phone: formData.get("phone") ?? "",
    city: formData.get("city") ?? "",
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success || !parsed.data.id) {
    return {
      ok: false,
      message:
        parsed.error?.issues[0]?.message ?? "Tedarikçi güncellenemedi.",
    };
  }

  const data = parsed.data;
  const nowIso = new Date().toISOString();

  const res = mutateLocalDb<SupplierActionResult>((db) => {
    const target = db.suppliers.find((s) => s.id === data.id);
    if (!target) {
      return { ok: false, message: "Tedarikçi bulunamadı." };
    }

    const dup = db.suppliers.some(
      (s) =>
        s.id !== target.id &&
        s.name.trim().toLocaleLowerCase("tr-TR") ===
          data.name.toLocaleLowerCase("tr-TR")
    );
    if (dup) {
      return {
        ok: false,
        message: `"${data.name}" adında başka bir tedarikçi zaten var.`,
      };
    }

    const oldName = target.name;
    target.name = data.name;
    target.contactName = data.contactName;
    target.phone = data.phone;
    target.city = data.city;
    target.notes = data.notes;
    target.updatedAt = nowIso;

    // İlişkili halılardaki tedarikçi adını da senkron tut
    if (oldName !== data.name) {
      const oldNorm = oldName.trim().toLocaleLowerCase("tr-TR");
      for (const p of db.products) {
        if (p.supplierName.trim().toLocaleLowerCase("tr-TR") === oldNorm) {
          p.supplierName = data.name;
        }
      }
    }

    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "SUPPLIER_UPDATE",
      entityType: "supplier",
      entityId: target.id,
      summary: `${target.name} tedarikçi bilgileri güncellendi.`,
      actorName: user.fullName,
      createdAt: nowIso,
    });

    return { ok: true, message: `${target.name} bilgileri güncellendi.` };
  });

  if (res.ok) {
    revalidatePath("/admin/stok");
    revalidatePath("/admin/urunler");
  }
  return res;
}

export async function deleteSupplierAction(formData: FormData) {
  const user = await requireOwnerUser();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const nowIso = new Date().toISOString();

  mutateLocalDb((db) => {
    const target = db.suppliers.find((s) => s.id === id);
    if (!target) return;

    db.suppliers = db.suppliers.filter((s) => s.id !== id);
    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "SUPPLIER_DELETE",
      entityType: "supplier",
      entityId: id,
      summary: `${target.name} tedarikçi kaydı silindi.`,
      actorName: user.fullName,
      createdAt: nowIso,
    });
  });

  revalidatePath("/admin/stok");
  revalidatePath("/admin/urunler");
}
