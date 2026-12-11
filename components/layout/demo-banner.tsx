import { storeConfig } from "@/lib/store-config";

export function DemoBanner() {
  if (!storeConfig.isDemo) return null;
  return (
    <div className="bg-amber-100 px-4 py-2 text-center text-xs text-amber-900">
      Bu site geliştirme aşamasındadır. Görünen ürün, fiyat ve görseller{" "}
      <strong>demo örnek veridir</strong>; gerçek mağaza ürünleri değildir.
    </div>
  );
}
