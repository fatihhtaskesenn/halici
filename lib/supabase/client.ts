import { createBrowserClient } from "@supabase/ssr";
import { requireSupabasePublicEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Tarayıcı bileşenleri (Client Components) için Supabase istemcisi oluşturur.
 * Yalnızca NEXT_PUBLIC_SUPABASE_URL ve NEXT_PUBLIC_SUPABASE_ANON_KEY kullanır.
 * Servis rolü anahtarı (service_role) ASLA tarayıcıya gönderilmez.
 */
export function createSupabaseBrowserClient() {
  const { url, anonKey } = requireSupabasePublicEnv();
  return createBrowserClient<Database>(url, anonKey);
}
