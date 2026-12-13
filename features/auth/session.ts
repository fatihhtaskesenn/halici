import crypto from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/env";
import { readLocalDb } from "@/lib/local-db";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AdminUser } from "@/types/admin";
import type { UserRole } from "@/types/common";

export const DEV_SESSION_COOKIE = "halici_admin_preview";

/**
 * Yerel geliştirme oturum sistemi YALNIZCA production dışında ve Supabase henüz
 * bağlanmadığında aktiftir. Canlı yayında (NODE_ENV === "production") ve Supabase
 * tanımlandığında kesin olarak devre dışıdır.
 */
export function isDevPreviewAuthEnabled(): boolean {
  return process.env.NODE_ENV !== "production" && !isSupabaseConfigured();
}

export const DEV_PREVIEW_CREDENTIALS = {
  ownerEmail: "yonetici@halici.local",
  staffEmail: "personel@halici.local",
  previewPasscode: "Halici2026!Demo",
} as const;

export interface VerifiedLocalSession {
  userId?: string;
  role: UserRole;
}

function getDevSigningKey(): string {
  return crypto
    .createHash("sha256")
    .update(`${process.cwd()}::halici-local-dev-only`)
    .digest("hex");
}

export function signDevSessionPayload(
  role: UserRole,
  userId?: string
): string {
  const exp = Date.now() + 12 * 60 * 60 * 1000;
  const payload = JSON.stringify({ userId, role, exp });
  const encoded = Buffer.from(payload, "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getDevSigningKey())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyDevSessionToken(
  token: string | undefined
): VerifiedLocalSession | null {
  if (!isDevPreviewAuthEnabled() || !token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getDevSigningKey())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as { userId?: string; role?: string; exp?: number };

    if (!parsed.exp || Date.now() > parsed.exp) return null;
    if (parsed.role === "owner" || parsed.role === "staff") {
      return {
        userId: typeof parsed.userId === "string" ? parsed.userId : undefined,
        role: parsed.role,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getCurrentAdminUser(): Promise<AdminUser | null> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return null;

      return {
        id: user.id,
        fullName:
          (typeof user.user_metadata?.full_name === "string" &&
            user.user_metadata.full_name) ||
          user.email ||
          "Yönetici",
        email: user.email ?? "",
        role: user.user_metadata?.role === "staff" ? "staff" : "owner",
        isDemoPreview: false,
      };
    } catch {
      return null;
    }
  }

  if (isDevPreviewAuthEnabled()) {
    const cookieStore = await cookies();
    const raw = cookieStore.get(DEV_SESSION_COOKIE)?.value;
    const session = verifyDevSessionToken(raw);
    if (!session) return null;

    const db = readLocalDb();
    const members = Array.isArray(db.staffMembers) ? db.staffMembers : [];
    const matchedMember = session.userId
      ? members.find((m) => m.id === session.userId)
      : members.find((m) => m.role === session.role && m.isActive);

    if (!matchedMember || !matchedMember.isActive) {
      return null;
    }

    return {
      id: matchedMember.id,
      fullName: matchedMember.fullName,
      email: matchedMember.email,
      role: matchedMember.role,
      isDemoPreview: true,
    };
  }

  return null;
}

export async function requireAdminUser(): Promise<AdminUser> {
  const user = await getCurrentAdminUser();
  if (!user) {
    redirect("/admin/giris");
  }
  return user;
}

export async function requireOwnerUser(): Promise<AdminUser> {
  const user = await requireAdminUser();
  if (user.role !== "owner") {
    redirect("/admin?yetki=kisitli");
  }
  return user;
}
