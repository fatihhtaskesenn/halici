import { isSupabaseConfigured } from "@/lib/env";

export default function HomePage() {
  const supabaseReady = isSupabaseConfigured();

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
      <div className="rounded-lg border border-stone-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-medium tracking-wider text-stone-500 uppercase">
          Aşama 0 — Temel Kurulum
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-stone-900">
          Halı Mağazası Yazılım Altyapısı Hazır
        </h1>
        <p className="mt-3 text-sm leading-6 text-stone-600">
          Next.js (App Router), TypeScript, Tailwind CSS ve Supabase bağlantı
          katmanı kuruldu. Public vitrin tasarımı ve yönetim paneli modülleri
          bir sonraki aşamalarda eklenecektir.
        </p>

        <div className="mt-6 rounded-md border border-stone-200 bg-stone-50 p-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="font-medium text-stone-700">
              Supabase Bağlantı Durumu
            </span>
            <span
              className={
                supabaseReady
                  ? "rounded bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
                  : "rounded bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800"
              }
            >
              {supabaseReady
                ? "Ortam Değişkenleri Tanımlı"
                : "Henüz Yapılandırılmadı"}
            </span>
          </div>
          {!supabaseReady && (
            <p className="mt-2 text-xs text-stone-500">
              Bağlantı için <code className="font-mono">.env.example</code>{" "}
              dosyasını <code className="font-mono">.env.local</code> olarak
              kopyalayıp kendi Supabase proje bilgilerinizi girin.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
