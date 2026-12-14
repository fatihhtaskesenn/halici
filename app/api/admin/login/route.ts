import { NextResponse, type NextRequest } from "next/server";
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

const loginBodySchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Geçerli bir e-posta adresi girin.")
    .max(120),
  password: z.string().min(6, "Şifre en az 6 karakter olmalıdır.").max(128),
});

export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Geçersiz istek gövdesi." },
      { status: 400 }
    );
  }

  const parsed = loginBodySchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Giriş bilgileri geçersiz.",
      },
      { status: 400 }
    );
  }

  const { email, password } = parsed.data;

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      return NextResponse.json(
        { ok: false, error: "E-posta veya şifre hatalı." },
        { status: 401 }
      );
    }
    return NextResponse.json({ ok: true });
  }

  if (isDevPreviewAuthEnabled()) {
    const db = readLocalDb();
    const members = Array.isArray(db.staffMembers) ? db.staffMembers : [];
    const member = members.find(
      (m) => m.email.toLowerCase() === email.toLowerCase()
    );

    if (!member || !verifyPassword(password, member.passwordHash)) {
      return NextResponse.json(
        { ok: false, error: "E-posta adresi veya şifre hatalı." },
        { status: 401 }
      );
    }

    if (!member.isActive) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Bu personel hesabı pasif durumdadır. Mağaza sahibi ile iletişime geçin.",
        },
        { status: 403 }
      );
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

    const isHttps =
      request.headers.get("x-forwarded-proto")?.includes("https") ||
      request.nextUrl.protocol === "https:";

    const response = NextResponse.json({ ok: true });
    response.cookies.set(DEV_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: isHttps ? "none" : "lax",
      secure: isHttps,
      partitioned: isHttps ? true : undefined,
      path: "/",
      maxAge: 12 * 60 * 60,
    });
    return response;
  }

  return NextResponse.json(
    {
      ok: false,
      error:
        "Canlı ortamda giriş yapabilmek için Supabase ortam değişkenleri tanımlanmalıdır.",
    },
    { status: 500 }
  );
}
