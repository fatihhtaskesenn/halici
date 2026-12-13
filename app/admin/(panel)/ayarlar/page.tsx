import { AdminSettingsForm } from "@/components/admin/settings-form";
import { requireOwnerUser } from "@/features/auth/session";
import { getDynamicStoreSettings } from "@/features/settings/queries";

export default async function AdminSettingsPage() {
  await requireOwnerUser();
  const settings = await getDynamicStoreSettings();

  return (
    <div className="space-y-6">
      <div className="border-b border-white/10 pb-4">
        <p className="text-[11px] font-medium tracking-[0.2em] text-brand-500 uppercase">
          Yalnızca Mağaza Sahibi · Yapılandırma
        </p>
        <h1 className="mt-1 font-serif text-3xl text-white">
          Mağaza, İletişim ve Vitrin Ayarları
        </h1>
        <p className="mt-1 text-xs text-fog">
          Burada kaydettiğiniz telefon, WhatsApp numarası, adres ve stok etiketi
          kuralları anında public müşteri vitrinine yansır.
        </p>
      </div>

      <AdminSettingsForm settings={settings} />
    </div>
  );
}
