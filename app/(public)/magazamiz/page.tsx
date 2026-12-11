import type { Metadata } from "next";
import { storeConfig } from "@/lib/store-config";

export const metadata: Metadata = {
  title: "Mağazamız",
  description: `${storeConfig.name} hakkında bilgi.`,
  alternates: { canonical: "/magazamiz" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-serif text-3xl text-stone-900">Mağazamız</h1>
      <div className="mt-6 space-y-4 leading-7 text-stone-700">
        <p>
          {storeConfig.name} olarak halı seçiminde size yardımcı oluyoruz.
          Ürünlerimizi mağazamızda görebilir, ölçü, renk ve desen konusunda
          bizden bilgi alabilirsiniz.
        </p>
        <p className="rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Bu sayfanın içeriği geçicidir. Mağaza hikâyesi, deneyim ve ürün
          yelpazesi gibi gerçek bilgiler mağaza sahibinden alınarak
          tamamlanacaktır.
        </p>
      </div>
    </div>
  );
}
