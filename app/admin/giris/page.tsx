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
    <main className="flex min-h-[100svh] flex-col items-center justify-center px-3 py-6 sm:px-4 sm:py-10">
      <div className="w-full max-w-3xl border border-white/12 bg-[#1b2028] p-4 shadow-2xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          <BrandLogo variant="header" inverted className="!h-12 sm:!h-16" />
          <h1 className="mt-3 font-serif text-xl text-white sm:mt-5 sm:text-2xl">
            İşletme Yönetim Paneli
          </h1>
          <p className="mt-1 text-[11px] leading-4 text-fog sm:mt-1.5 sm:text-xs sm:leading-5">
            Vitrin, dükkan halı stokları, mağaza içi satış ve ciro yönetimi
          </p>
        </div>

        <div className="mt-5 sm:mt-7">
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
