"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  DEV_PREVIEW_CREDENTIALS,
  DEV_SESSION_COOKIE,
  isDevPreviewAuthEnabled,
  signDevSessionPayload,
} from "@/features/auth/session";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const loginSchema = z.object({
  email: z.string().trim().email("Geçerli bir e-posta adresi girin.").max(120),
  password: z.string().min(6, "Şifre en az 6 karakter olmalıdır.").max(128),
  previewRole: z.enum(["owner", "staff"]).optional(),
});

export interface AuthActionState {
  error?: string;
}

export async function loginAdminAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    previewRole: formData.get("previewRole") || undefined,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Giriş bilgileri geçersiz.",
    };
  }

  const { email, password, previewRole } = parsed.data;

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      return { error: "E-posta veya şifre hatalı." };
    }
    redirect("/admin");
  }

  if (isDevPreviewAuthEnabled()) {
    const isValidPreviewPass =
      password === DEV_PREVIEW_CREDENTIALS.previewPasscode;
    const isKnownEmail =
      email === DEV_PREVIEW_CREDENTIALS.ownerEmail ||
      email === DEV_PREVIEW_CREDENTIALS.staffEmail;

    if (!isValidPreviewPass || !isKnownEmail) {
      return {
        error:
          "Yerel önizleme bilgileri eşleşmedi. Ön tanımlı bilgileri kullanın veya .env.local ile Supabase Auth bağlayın.",
      };
    }

    const role =
      previewRole ??
      (email === DEV_PREVIEW_CREDENTIALS.staffEmail ? "staff" : "owner");

    const token = signDevSessionPayload(role);
    const cookieStore = await cookies();
    cookieStore.set(DEV_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
      maxAge: 12 * 60 * 60,
    });

    redirect("/admin");
  }

  return {
    error:
      "Canlı ortamda giriş yapabilmek için Supabase ortam değişkenleri (.env.local) tanımlanmalıdır.",
  };
}

export async function logoutAdminAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    } catch {
      // oturum temizlemeye devam et
    }
  }

  const cookieStore = await cookies();
  cookieStore.delete(DEV_SESSION_COOKIE);
  redirect("/admin/giris");
}
