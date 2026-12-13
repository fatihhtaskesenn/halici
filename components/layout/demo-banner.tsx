import { storeConfig } from "@/lib/store-config";

export function DemoBanner({ isDemo }: { isDemo?: boolean }) {
  const show = isDemo ?? storeConfig.isDemo;
  if (!show) return null;

  return (
    <div className="border-y border-line bg-white/[0.02] px-4 py-2.5 text-center text-[11px] tracking-wide text-fog">
      Geliştirme aşaması — görünen ürün, fiyat ve görseller{" "}
      <strong className="font-medium text-chalk">demo örnek veridir</strong>.
    </div>
  );
}
