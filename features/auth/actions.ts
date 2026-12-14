"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  DEV_SESSION_COOKIE,
  isDevPreviewAuthEnabled,
  signDevSessionPayload,
} from "@/features/auth/session";
import { isSupabaseConfigured } from "@/lib/env";
import { mutateLocalDb, readLocalDb } from "@/lib/local-db";
import { verifyPassword } from "@/lib/password";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Geçerli bir e-posta adresi girin.")
    .max(120),
  password: z.string().min(6, "Şifre en az 6 karakter olmalıdır.").max(128),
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
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Giriş bilgileri geçersiz.",
    };
  }

  const { email, password } = parsed.data;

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
    const db = readLocalDb();
    const member = db.staffMembers.find(
      (m) => m.email.toLowerCase() === email.toLowerCase()
    );

    if (!member || !verifyPassword(password, member.passwordHash)) {
      return {
        error: "E-posta adresi veya şifre hatalı.",
      };
    }

    if (!member.isActive) {
      return {
        error:
          "Bu personel hesabı pasif durumdadır. Mağaza sahibi ile iletişime geçin.",
      };
    }

    const nowIso = new Date().toISOString();
    mutateLocalDb((draft) => {
      const target = draft.staffMembers.find((m) => m.id === member.id);
      if (target) {
        target.lastLoginAt = nowIso;
      }
    });

    const token = signDevSessionPayload(
      member.role,
      member.id,
      member.fullName,
      member.email
    );
    const [cookieStore, headerList] = await Promise.all([cookies(), headers()]);
    const isHttps = headerList.get("x-forwarded-proto") === "https";
    cookieStore.set(DEV_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: isHttps ? "none" : "lax",
      secure: isHttps,
      partitioned: isHttps ? true : undefined,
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
