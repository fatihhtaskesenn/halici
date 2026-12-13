"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOwnerUser } from "@/features/auth/session";
import { tlToKurus } from "@/lib/format";
import { mutateLocalDb, readLocalDb } from "@/lib/local-db";
import type { ExpenseRecord } from "@/types/admin";

const expenseSchema = z.object({
  category: z.string().trim().min(2, "Gider kategorisi seçin.").max(60),
  amountTl: z.coerce
    .number()
    .min(1, "Gider tutarı en az 1 TL olmalıdır.")
    .max(10_000_000),
  paymentMethod: z.enum(["cash", "card", "transfer", "other"]),
  expenseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Geçerli bir tarih seçin."),
  description: z.string().trim().min(2, "Açıklama girin.").max(240),
});

export interface ExpenseActionResult {
  ok: boolean;
  message: string;
}

export async function createExpenseAction(
  _prev: ExpenseActionResult,
  formData: FormData
): Promise<ExpenseActionResult> {
  const user = await requireOwnerUser();

  const parsed = expenseSchema.safeParse({
    category: formData.get("category") ?? "",
    amountTl: formData.get("amountTl") ?? 0,
    paymentMethod: formData.get("paymentMethod") ?? "cash",
    expenseDate:
      formData.get("expenseDate") || new Date().toISOString().slice(0, 10),
    description: formData.get("description") ?? "",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Gider bilgisi doğrulanamadı.",
    };
  }

  const nowIso = new Date().toISOString();
  const data = parsed.data;

  mutateLocalDb((db) => {
    const newExp: ExpenseRecord = {
      id: `exp-${crypto.randomUUID()}`,
      category: data.category,
      amountKurus: tlToKurus(data.amountTl),
      paymentMethod: data.paymentMethod,
      expenseDate: data.expenseDate,
      description: data.description,
      isCancelled: false,
      createdByName: user.fullName,
      createdAt: nowIso,
    };

    db.expenses.unshift(newExp);
    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "EXPENSE_CREATE",
      entityType: "expense",
      entityId: newExp.id,
      summary: `${newExp.category} gider kaydı eklendi.`,
      actorName: user.fullName,
      createdAt: nowIso,
    });
  });

  revalidatePath("/admin");
  revalidatePath("/admin/finans");

  return { ok: true, message: "Gider kaydı eklendi." };
}

export async function cancelExpenseAction(formData: FormData) {
  const user = await requireOwnerUser();
  const expenseId = String(formData.get("expenseId") ?? "");
  if (!expenseId) return;

  const nowIso = new Date().toISOString();

  mutateLocalDb((db) => {
    const exp = db.expenses.find((e) => e.id === expenseId);
    if (!exp || exp.isCancelled) return;
    exp.isCancelled = true;
    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "EXPENSE_CANCEL",
      entityType: "expense",
      entityId: exp.id,
      summary: `${exp.category} gider kaydı iptal edildi (kayıt geçmişi korundu).`,
      actorName: user.fullName,
      createdAt: nowIso,
    });
  });

  revalidatePath("/admin");
  revalidatePath("/admin/finans");
}

export async function updateExpenseAction(
  _prev: ExpenseActionResult,
  formData: FormData
): Promise<ExpenseActionResult> {
  const user = await requireOwnerUser();
  const expenseId = String(formData.get("expenseId") ?? "");
  const parsed = expenseSchema.safeParse({
    category: formData.get("category") ?? "",
    amountTl: formData.get("amountTl") ?? 0,
    paymentMethod: formData.get("paymentMethod") ?? "cash",
    expenseDate: formData.get("expenseDate") ?? "",
    description: formData.get("description") ?? "",
  });

  if (!expenseId || !parsed.success) {
    return {
      ok: false,
      message: parsed.error?.issues[0]?.message ?? "Gider güncellenemedi.",
    };
  }

  const data = parsed.data;
  const nowIso = new Date().toISOString();

  const res = mutateLocalDb<ExpenseActionResult>((db) => {
    const exp = db.expenses.find((e) => e.id === expenseId);
    if (!exp) return { ok: false, message: "Gider kaydı bulunamadı." };

    const prevAmount = exp.amountKurus;
    exp.category = data.category;
    exp.amountKurus = tlToKurus(data.amountTl);
    exp.paymentMethod = data.paymentMethod;
    exp.expenseDate = data.expenseDate;
    exp.description = data.description;

    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "EXPENSE_UPDATE",
      entityType: "expense",
      entityId: exp.id,
      summary: `${exp.category} gideri güncellendi (${prevAmount / 100} ₺ → ${exp.amountKurus / 100} ₺).`,
      actorName: user.fullName,
      createdAt: nowIso,
    });

    return { ok: true, message: "Gider kaydı güncellendi." };
  });

  if (res.ok) {
    revalidatePath("/admin");
    revalidatePath("/admin/finans");
  }
  return res;
}

export async function restoreExpenseAction(formData: FormData) {
  const user = await requireOwnerUser();
  const expenseId = String(formData.get("expenseId") ?? "");
  if (!expenseId) return;
  const nowIso = new Date().toISOString();

  mutateLocalDb((db) => {
    const exp = db.expenses.find((e) => e.id === expenseId);
    if (!exp || !exp.isCancelled) return;
    exp.isCancelled = false;
    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "EXPENSE_RESTORE",
      entityType: "expense",
      entityId: exp.id,
      summary: `${exp.category} gider kaydı yeniden aktif edildi.`,
      actorName: user.fullName,
      createdAt: nowIso,
    });
  });

  revalidatePath("/admin");
  revalidatePath("/admin/finans");
}

export async function getAdminExpenses(): Promise<ExpenseRecord[]> {
  await requireOwnerUser();
  return readLocalDb().expenses;
}
