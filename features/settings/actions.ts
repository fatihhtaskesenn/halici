"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOwnerUser } from "@/features/auth/session";
import { mutateLocalDb } from "@/lib/local-db";

const settingsSchema = z.object({
  storeName: z.string().trim().min(1, "Mağaza adı zorunludur.").max(80),
  tagline: z.string().trim().min(1, "Kısa slogan zorunludur.").max(200),
  phone: z.string().trim().max(40),
  whatsappNumber: z.string().trim().max(40),
  address: z.string().trim().max(240),
  mapUrl: z.string().trim().max(500),
  mapEmbedUrl: z.string().trim().max(600),
  instagramUrl: z.string().trim().max(240),
  facebookUrl: z.string().trim().max(240),
  workingHoursText: z.string().trim().max(600),
  stockDisplayMode: z.enum(["status_only", "ask_when_low"]),
  isDemo: z.boolean(),
});

export interface ActionResult {
  ok: boolean;
  message: string;
}

export async function updateStoreSettingsAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const user = await requireOwnerUser();

  const parsed = settingsSchema.safeParse({
    storeName: formData.get("storeName") ?? "",
    tagline: formData.get("tagline") ?? "",
    phone: formData.get("phone") ?? "",
    whatsappNumber: formData.get("whatsappNumber") ?? "",
    address: formData.get("address") ?? "",
    mapUrl: formData.get("mapUrl") ?? "",
    mapEmbedUrl: formData.get("mapEmbedUrl") ?? "",
    instagramUrl: formData.get("instagramUrl") ?? "",
    facebookUrl: formData.get("facebookUrl") ?? "",
    workingHoursText: formData.get("workingHoursText") ?? "",
    stockDisplayMode: formData.get("stockDisplayMode") ?? "status_only",
    isDemo: formData.get("isDemo") === "on",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Ayarlar doğrulanamadı.",
    };
  }

  const nowIso = new Date().toISOString();

  mutateLocalDb((db) => {
    db.settings = {
      ...parsed.data,
      updatedAt: nowIso,
    };
    db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID()}`,
      action: "SETTINGS_UPDATE",
      entityType: "store_settings",
      summary: "Mağaza ve vitrin iletişim ayarları güncellendi.",
      actorName: user.fullName,
      createdAt: nowIso,
    });
  });

  revalidatePath("/", "layout");
  revalidatePath("/iletisim");
  revalidatePath("/magazamiz");
  revalidatePath("/urunler");
  revalidatePath("/admin");
  revalidatePath("/admin/vitrin");
  revalidatePath("/admin/ayarlar");

  return {
    ok: true,
    message: "Mağaza ayarları kaydedildi ve public vitrine yansıtıldı.",
  };
}
