import { storeConfig } from "@/lib/store-config";

export function DemoBanner() {
  if (!storeConfig.isDemo) return null;
  return (
    <div className="bg-ink px-4 py-2 text-center text-[11px] tracking-wide text-white/80">
      Geliştirme aşaması — görünen ürün, fiyat ve görseller{" "}
      <strong className="font-medium text-white">demo örnek veridir</strong>.
    </div>
  );
}
