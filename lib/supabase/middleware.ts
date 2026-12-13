import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getPublicEnv, isSupabaseConfigured } from "@/lib/env";
import type { Database } from "@/types/database";

interface CookieToSet {
  name: string;
  value: string;
  options: CookieOptions;
}

/**
 * Supabase oturum çerezlerini yeniler.
 * Supabase ortam değişkenleri henüz tanımlanmadıysa isteği engellemeden devam ettirir.
 * Aşama 2'de /admin rotaları için kimlik doğrulama ve rol kontrolü buraya bağlanacaktır.
 */
export async function updateSupabaseSession(
  request: NextRequest
): Promise<NextResponse> {
  const { pathname } = request.nextUrl;
  const isProtectedAdminPath =
    pathname.startsWith("/admin") && !pathname.startsWith("/admin/giris");

  let response = NextResponse.next({
    request,
  });

  if (!isSupabaseConfigured()) {
    if (isProtectedAdminPath) {
      const devCookie = request.cookies.get("halici_admin_preview")?.value;
      if (!devCookie) {
        const loginUrl = request.nextUrl.clone();
        loginUrl.pathname = "/admin/giris";
        const redirectRes = NextResponse.redirect(loginUrl);
        redirectRes.headers.set("Cache-Control", "no-store, must-revalidate");
        return redirectRes;
      }
      response.headers.set("Cache-Control", "no-store, must-revalidate");
    }
    return response;
  }

  const env = getPublicEnv();
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return response;
  }

  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: CookieToSet[]) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isProtectedAdminPath && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/admin/giris";
    return NextResponse.redirect(loginUrl);
  }

  return response;
}
