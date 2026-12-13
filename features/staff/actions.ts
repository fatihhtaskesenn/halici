"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireOwnerUser } from "@/features/auth/session";
import {
  isSupabaseConfigured,
  requireSupabasePublicEnv,
} from "@/lib/env";
import { mutateLocalDb, readLocalDb } from "@/lib/local-db";
import { hashPassword } from "@/lib/password";
import type { SanitizedStaffMember } from "@/types/admin";
import type { UserRole } from "@/types/common";

const createStaffSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Personel adı soyadı en az 2 karakter olmalıdır.")
    .max(80),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Geçerli bir e-posta adresi girin.")
    .max(120),
  password: z
    .string()
    .min(6, "Personel giriş şifresi en az 6 karakter olmalıdır.")
    .max(128),
  phone: z.string().trim().max(40),
  title: z.string().trim().min(2, "Görev/ünvan girin.").max(60),
  role: z.enum(["staff", "owner"]),
  notes: z.string().trim().max(240),
});

const resetPasswordSchema = z.object({
  staffId: z.string().min(1),
  newPassword: z
    .string()
    .min(6, "Yeni şifre en az 6 karakter olmalıdır.")
    .max(128),
});

export interface StaffActionResult {
  ok: boolean;
  message: string;
}

export async function getSanitizedStaffMembers(): Promise<
  SanitizedStaffMember[]
> {
  await requireOwnerUser();
  const db = readLocalDb();
  const completedSales = db.sales.filter((s) => s.status === "completed");

  return db.staffMembers.map((member) => {
    const normalizedName = member.fullName.trim().toLocaleLowerCase("tr-TR");
    const memberSales = completedSales.filter((s) => {
      const soldBy = s.soldByName.trim().toLocaleLowerCase("tr-TR");
      return (
        soldBy === normalizedName ||
        soldBy.startsWith(`${normalizedName} (`)
      );
    });

    const completedSalesRevenueKurus = memberSales.reduce(
      (sum, s) => sum + s.totalKurus,
      0
    );

    const { passwordHash, ...safeMember } = member;
    void passwordHash;

    return {
      ...safeMember,
      completedSalesCount: memberSales.length,
      completedSalesRevenueKurus,
    };
  });
}

export async function createStaffMemberAction(
  _prev: StaffActionResult,
  formData: FormData
): Promise<StaffActionResult> {
  const actor = await requireOwnerUser();

  const parsed = createStaffSchema.safeParse({
    fullName: formData.get("fullName") ?? "",
    email: formData.get("email") ?? "",
    password: formData.get("password") ?? "",
    phone: formData.get("phone") ?? "",
    title: formData.get("title") ?? "Satış Personeli",
    role: formData.get("role") ?? "staff",
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "Personel bilgileri doğrulanamadı.",
    };
  }

  const data = parsed.data;
  const nowIso = new Date().toISOString();

  // Supabase bağlıysa ve service role key tanımlıysa Supabase Auth üzerinde de kullanıcı oluştur
  if (isSupabaseConfigured()) {
    const { url } = requireSupabasePublicEnv();
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    if (!serviceKey) {
      return {
        ok: false,
        message:
          "Supabase modunda yeni personel hesabı oluşturmak için sunucuda SUPABASE_SERVICE_ROLE_KEY tanımlanmalıdır.",
      };
    }

    const adminClient = createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: createdAuth, error: authErr } =
      await adminClient.auth.admin.createUser({
        email: data.email,
        password: data.password,
        email_confirm: true,
        user_metadata: {
          full_name: data.fullName,
          role: data.role,
        },
      });

    if (authErr || !createdAuth.user) {
      return {
        ok: false,
        message:
          authErr?.message ??
          "Supabase üzerinde personel hesabı oluşturulamadı.",
      };
    }

    await adminClient.from("profiles").upsert({
      id: createdAuth.user.id,
      full_name: data.fullName,
      email: data.email,
      phone: data.phone,
      title: data.title,
      role: data.role,
      notes: data.notes,
      is_active: true,
    });
  }

  const passwordHash = hashPassword(data.password);

  const res = mutateLocalDb<StaffActionResult>((db) => {
    const duplicate = db.staffMembers.some(
      (m) => m.email.toLowerCase() === data.email.toLowerCase()
    );
    if (duplicate) {
      return {
        ok: false,
        message: "Bu e-posta adresiyle kayıtlı bir personel zaten mevcut.",
      };
    }

    const newStaffId = `staff-${crypto.randomUUID()}`;
    db.staffMembers.push({
      id: newStaffId,
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      title: data.title,
      role: data.role,
      isActive: true,
      passwordHash,
      notes: data.notes,
      createdAt: nowIso,
      updatedAt: nowIso,
    });

    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "STAFF_CREATE",
      entityType: "staff",
      entityId: newStaffId,
      summary: `${data.fullName} (${data.email}) ${
        data.role === "owner" ? "Mağaza Sahibi" : "Satış Personeli"
      } yetkisiyle eklendi.`,
      actorName: actor.fullName,
      createdAt: nowIso,
    });

    return {
      ok: true,
      message: `${data.fullName} personel listesine eklendi. E-posta ve belirlediğiniz şifre ile yönetim paneline giriş yapabilir.`,
    };
  });

  if (res.ok) {
    revalidatePath("/admin/personel");
    revalidatePath("/admin/giris");
    revalidatePath("/admin");
  }

  return res;
}

export async function toggleStaffActiveAction(formData: FormData) {
  const actor = await requireOwnerUser();
  const staffId = String(formData.get("staffId") ?? "");
  const nowIso = new Date().toISOString();

  mutateLocalDb((db) => {
    const target = db.staffMembers.find((m) => m.id === staffId);
    if (!target) return;
    if (
      target.id === actor.id ||
      target.email.toLowerCase() === actor.email.toLowerCase()
    ) {
      return;
    }

    target.isActive = !target.isActive;
    target.updatedAt = nowIso;

    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "STAFF_STATUS_TOGGLE",
      entityType: "staff",
      entityId: target.id,
      summary: `${target.fullName} hesabı ${
        target.isActive ? "aktif edildi" : "pasife alındı"
      }.`,
      actorName: actor.fullName,
      createdAt: nowIso,
    });
  });

  revalidatePath("/admin/personel");
  revalidatePath("/admin/giris");
}

export async function updateStaffRoleAction(formData: FormData) {
  const actor = await requireOwnerUser();
  const staffId = String(formData.get("staffId") ?? "");
  const nextRole = String(formData.get("role") ?? "staff") as UserRole;
  if (nextRole !== "owner" && nextRole !== "staff") return;
  const nowIso = new Date().toISOString();

  mutateLocalDb((db) => {
    const target = db.staffMembers.find((m) => m.id === staffId);
    if (!target) return;
    if (
      target.id === actor.id ||
      target.email.toLowerCase() === actor.email.toLowerCase()
    ) {
      return;
    }

    target.role = nextRole;
    target.updatedAt = nowIso;

    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "STAFF_ROLE_UPDATE",
      entityType: "staff",
      entityId: target.id,
      summary: `${target.fullName} yetki rolü ${
        nextRole === "owner" ? "Mağaza Sahibi" : "Satış Personeli"
      } olarak güncellendi.`,
      actorName: actor.fullName,
      createdAt: nowIso,
    });
  });

  revalidatePath("/admin/personel");
}

export async function resetStaffPasswordAction(
  _prev: StaffActionResult,
  formData: FormData
): Promise<StaffActionResult> {
  const actor = await requireOwnerUser();
  const parsed = resetPasswordSchema.safeParse({
    staffId: formData.get("staffId") ?? "",
    newPassword: formData.get("newPassword") ?? "",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "Yeni şifre en az 6 karakter olmalı.",
    };
  }

  const { staffId, newPassword } = parsed.data;
  const nextHash = hashPassword(newPassword);
  const nowIso = new Date().toISOString();

  const res = mutateLocalDb<StaffActionResult>((db) => {
    const target = db.staffMembers.find((m) => m.id === staffId);
    if (!target) {
      return { ok: false, message: "Personel kaydı bulunamadı." };
    }

    target.passwordHash = nextHash;
    target.updatedAt = nowIso;

    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "STAFF_PASSWORD_RESET",
      entityType: "staff",
      entityId: target.id,
      summary: `${target.fullName} personel giriş şifresi güncellendi.`,
      actorName: actor.fullName,
      createdAt: nowIso,
    });

    return {
      ok: true,
      message: `${target.fullName} için yeni giriş şifresi kaydedildi.`,
    };
  });

  revalidatePath("/admin/personel");
  return res;
}

const updateProfileSchema = z.object({
  staffId: z.string().min(1),
  fullName: z.string().trim().min(2, "Ad soyad en az 2 karakter olmalıdır.").max(80),
  email: z.string().trim().toLowerCase().email("Geçerli bir e-posta girin.").max(120),
  phone: z.string().trim().max(40),
  title: z.string().trim().min(2, "Görev/ünvan girin.").max(60),
  notes: z.string().trim().max(240),
});

export async function updateStaffProfileAction(
  _prev: StaffActionResult,
  formData: FormData
): Promise<StaffActionResult> {
  const actor = await requireOwnerUser();
  const parsed = updateProfileSchema.safeParse({
    staffId: formData.get("staffId") ?? "",
    fullName: formData.get("fullName") ?? "",
    email: formData.get("email") ?? "",
    phone: formData.get("phone") ?? "",
    title: formData.get("title") ?? "",
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Profil bilgileri geçersiz.",
    };
  }

  const data = parsed.data;
  const nowIso = new Date().toISOString();

  const res = mutateLocalDb<StaffActionResult>((db) => {
    const target = db.staffMembers.find((m) => m.id === data.staffId);
    if (!target) return { ok: false, message: "Personel bulunamadı." };

    const dup = db.staffMembers.some(
      (m) => m.id !== target.id && m.email.toLowerCase() === data.email
    );
    if (dup) {
      return { ok: false, message: "Bu e-posta başka bir personelde kayıtlı." };
    }

    target.fullName = data.fullName;
    target.email = data.email;
    target.phone = data.phone;
    target.title = data.title;
    target.notes = data.notes;
    target.updatedAt = nowIso;

    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "STAFF_PROFILE_UPDATE",
      entityType: "staff",
      entityId: target.id,
      summary: `${target.fullName} personel profili güncellendi.`,
      actorName: actor.fullName,
      createdAt: nowIso,
    });

    return { ok: true, message: `${target.fullName} profili güncellendi.` };
  });

  if (res.ok) {
    revalidatePath("/admin/personel");
    revalidatePath("/admin", "layout");
  }
  return res;
}

export async function deleteStaffMemberAction(formData: FormData) {
  const actor = await requireOwnerUser();
  const staffId = String(formData.get("staffId") ?? "");
  const nowIso = new Date().toISOString();

  mutateLocalDb((db) => {
    const target = db.staffMembers.find((m) => m.id === staffId);
    if (!target) return;
    if (
      target.id === actor.id ||
      target.email.toLowerCase() === actor.email.toLowerCase()
    ) {
      return;
    }

    const activeOwners = db.staffMembers.filter(
      (m) => m.role === "owner" && m.isActive
    );
    if (target.role === "owner" && activeOwners.length <= 1) {
      return;
    }

    db.staffMembers = db.staffMembers.filter((m) => m.id !== staffId);

    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "STAFF_DELETE",
      entityType: "staff",
      entityId: staffId,
      summary: `${target.fullName} (${target.email}) personel kaydı silindi.`,
      actorName: actor.fullName,
      createdAt: nowIso,
    });
  });

  revalidatePath("/admin/personel");
  revalidatePath("/admin/giris");
}
