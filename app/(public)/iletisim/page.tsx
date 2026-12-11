import type { Metadata } from "next";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";
import { storeConfig } from "@/lib/store-config";

export const metadata: Metadata = {
  title: "İletişim ve Konum",
  description: "Mağaza adresi, telefon, çalışma saatleri ve harita.",
  alternates: { canonical: "/iletisim" },
};

export default function ContactPage() {
  const whatsapp = buildGeneralWhatsAppUrl(storeConfig.whatsappNumber);
  const hasAnything =
    storeConfig.address ||
    storeConfig.phone ||
    whatsapp ||
    storeConfig.workingHours.length > 0;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-serif text-3xl text-stone-900">İletişim ve konum</h1>

      {!hasAnything && (
        <p className="mt-6 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Mağaza iletişim bilgileri henüz girilmedi. Adres, telefon, WhatsApp ve
          çalışma saatleri mağaza ayarlarından tanımlandığında burada
          görünecektir.
        </p>
      )}

      <div className="mt-6 space-y-6">
        {storeConfig.address && (
          <section>
            <h2 className="flex items-center gap-2 font-medium text-stone-900">
              <MapPin aria-hidden className="size-4" /> Adres
            </h2>
            <p className="mt-1 text-stone-700">{storeConfig.address}</p>
            {storeConfig.mapUrl && (
              <a
                href={storeConfig.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-block text-sm text-brand-700 hover:underline"
              >
                Haritada aç
              </a>
            )}
          </section>
        )}

        {(storeConfig.phone || whatsapp) && (
          <section className="flex flex-wrap gap-3">
            {storeConfig.phone && (
              <a
                href={`tel:${storeConfig.phone.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-2 rounded-md bg-brand-700 px-5 py-3 text-white hover:bg-brand-800"
              >
                <Phone aria-hidden className="size-5" /> Ara
              </a>
            )}
            {whatsapp && (
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-emerald-700 px-5 py-3 text-white hover:bg-emerald-800"
              >
                <MessageCircle aria-hidden className="size-5" /> WhatsApp
              </a>
            )}
          </section>
        )}

        {storeConfig.workingHours.length > 0 && (
          <section>
            <h2 className="font-medium text-stone-900">Çalışma saatleri</h2>
            <dl className="mt-2 divide-y divide-stone-200 border-y border-stone-200 text-sm">
              {storeConfig.workingHours.map((row) => (
                <div key={row.day} className="flex justify-between py-2">
                  <dt className="text-stone-600">{row.day}</dt>
                  <dd className="font-medium text-stone-900">{row.hours}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
    </div>
  );
}
