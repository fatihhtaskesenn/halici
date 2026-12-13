import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminLoginForm } from "@/components/admin/login-form";
import { BrandLogo } from "@/components/ui/brand-logo";
import {
  DEV_PREVIEW_CREDENTIALS,
  getCurrentAdminUser,
  isDevPreviewAuthEnabled,
} from "@/features/auth/session";

export default async function AdminLoginPage() {
  const existingUser = await getCurrentAdminUser();
  if (existingUser) {
    redirect("/admin");
  }

  const devPreview = isDevPreviewAuthEnabled();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md border border-white/12 bg-[#1b2028] p-7 shadow-2xl sm:p-9">
        <div className="flex flex-col items-center text-center">
          <BrandLogo variant="header" inverted />
          <h1 className="mt-5 font-serif text-2xl text-white">
            İşletme Yönetim Paneli
          </h1>
          <p className="mt-1.5 text-xs leading-5 text-fog">
            Vitrin, dükkan halı stokları, mağaza içi satış ve ciro yönetimi
          </p>
        </div>

        <div className="mt-7">
          <AdminLoginForm
            devPreviewEnabled={devPreview}
            defaultOwnerEmail={
              devPreview ? DEV_PREVIEW_CREDENTIALS.ownerEmail : ""
            }
            defaultStaffEmail={
              devPreview ? DEV_PREVIEW_CREDENTIALS.staffEmail : ""
            }
            defaultPreviewPassword={
              devPreview ? DEV_PREVIEW_CREDENTIALS.previewPasscode : ""
            }
          />
        </div>

        {devPreview && (
          <p className="mt-5 border-t border-white/10 pt-4 text-[11px] leading-5 text-muted">
            Not: Henüz <code className="font-mono text-fog">.env.local</code>{" "}
            üzerinde Supabase tanımlı olmadığı için giriş alanları yerel geliştirme
            önizlemesi amacıyla dolu getirilmiştir. Canlı ortamda otomatik devre
            dışı kalır.
          </p>
        )}
      </div>

      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 text-xs tracking-wider text-fog uppercase transition-colors hover:text-white"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Müşteri Vitrinine Dön
      </Link>
    </main>
  );
}
