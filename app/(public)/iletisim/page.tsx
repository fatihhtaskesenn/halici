import type { Metadata } from "next";
import Link from "next/link";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { storeConfig } from "@/lib/store-config";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "İletişim ve Konum",
  description: "Mağaza adresi, telefon, çalışma saatleri ve harita.",
  alternates: { canonical: "/iletisim" },
};

export default function ContactPage() {
  const whatsapp = buildGeneralWhatsAppUrl(storeConfig.whatsappNumber);
  const hasAnything =
    Boolean(storeConfig.address) ||
    Boolean(storeConfig.phone) ||
    Boolean(whatsapp) ||
    storeConfig.workingHours.length > 0;

  return (
    <>
      <PageHero
        eyebrow="Ziyaret Edin"
        title="İletişim ve Mağaza Konumu"
        description="Halılarımızı yakından görmek, ölçü danışmak veya fiyat bilgisi almak için mağazamıza uğrayabilir ya da doğrudan bize ulaşabilirsiniz."
        breadcrumbs={[{ label: "Ana Sayfa", href: "/" }, { label: "İletişim" }]}
      />

      <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
        {!hasAnything && (
          <Reveal className="mb-12 border border-amber-400/35 bg-amber-950/35 p-6 text-sm leading-6 text-amber-200/90">
            <strong className="text-amber-100">Bilgilendirme:</strong> Mağaza
            açık adresi, telefon numarası, WhatsApp hattı ve çalışma saatleri
            henüz sisteme girilmedi. Yönetim panelinden mağaza ayarları
            kaydedildiğinde bu alanlar otomatik olarak güncellenecektir.
          </Reveal>
        )}

        <div className="grid gap-8 lg:grid-cols-3">
          <Reveal className="border border-line bg-sand/55 p-8">
            <div className="flex items-center gap-3 text-brand-500">
              <MapPin aria-hidden className="size-5" />
              <span className="text-[11px] font-medium tracking-[0.2em] uppercase">
                Mağaza Adresi
              </span>
            </div>
            <h2 className="mt-4 font-serif text-2xl text-chalk">
              Fiziksel Mağaza
            </h2>
            {storeConfig.address ? (
              <>
                <p className="mt-3 text-sm leading-7 text-fog">
                  {storeConfig.address}
                </p>
                {storeConfig.mapUrl && (
                  <a
                    href={storeConfig.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-u mt-5 inline-block text-xs font-medium tracking-[0.18em] text-brand-500 uppercase"
                  >
                    Haritada aç
                  </a>
                )}
              </>
            ) : (
              <p className="mt-3 text-sm leading-6 text-muted">
                Adres ve harita bağlantısı mağaza ayarlarından eklendiğinde
                burada görüntülenecektir.
              </p>
            )}
          </Reveal>

          <Reveal
            delay={110}
            className="border border-white/20 bg-white/[0.04] p-8 backdrop-blur-xs"
          >
            <div className="flex items-center gap-3 text-brand-500">
              <MessageCircle aria-hidden className="size-5" />
              <span className="text-[11px] font-medium tracking-[0.2em] uppercase">
                Doğrudan İletişim
              </span>
            </div>
            <h2 className="mt-4 font-serif text-2xl text-chalk">
              Telefon & WhatsApp
            </h2>
            {storeConfig.phone || whatsapp ? (
              <div className="mt-6 flex flex-col gap-3">
                {storeConfig.phone && (
                  <a
                    href={`tel:${storeConfig.phone.replace(/\s/g, "")}`}
                    className="btn-primary"
                  >
                    <Phone aria-hidden className="size-4" />
                    {storeConfig.phone}
                  </a>
                )}
                {whatsapp && (
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 border border-emerald-400/25 bg-emerald-700/90 px-6 py-3.5 text-xs font-medium tracking-[0.18em] text-white uppercase transition-colors hover:bg-emerald-600"
                  >
                    <MessageCircle aria-hidden className="size-4" />
                    WhatsApp ile yazın
                  </a>
                )}
              </div>
            ) : (
              <p className="mt-3 text-sm leading-6 text-fog">
                Telefon ve WhatsApp numarası tanımlandığında tek dokunuşla arama
                ve mesajlaşma butonları burada aktif olacaktır.
              </p>
            )}
          </Reveal>

          <Reveal delay={220} className="border border-line bg-sand/55 p-8">
            <div className="flex items-center gap-3 text-brand-500">
              <Clock aria-hidden className="size-5" />
              <span className="text-[11px] font-medium tracking-[0.2em] uppercase">
                Ziyaret Saatleri
              </span>
            </div>
            <h2 className="mt-4 font-serif text-2xl text-chalk">
              Çalışma Saatleri
            </h2>
            {storeConfig.workingHours.length > 0 ? (
              <dl className="mt-4 divide-y divide-line border-y border-line text-sm">
                {storeConfig.workingHours.map((row) => (
                  <div key={row.day} className="flex justify-between py-2.5">
                    <dt className="text-fog">{row.day}</dt>
                    <dd className="font-medium text-chalk">{row.hours}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-3 text-sm leading-6 text-muted">
                Çalışma gün ve saatleri mağaza ayarlarından tanımlandığında
                burada listelenecektir.
              </p>
            )}
          </Reveal>
        </div>

        <Reveal className="mt-16 flex flex-col items-start justify-between gap-6 border border-line bg-white/[0.025] p-8 sm:flex-row sm:items-center sm:p-12">
          <div>
            <p className="eyebrow">Vitrin</p>
            <h2 className="mt-2 font-serif text-2xl text-chalk sm:text-3xl">
              Mağazamıza gelmeden önce halı modellerimizi inceleyin.
            </h2>
          </div>
          <Link href="/urunler" className="btn-primary shrink-0">
            Kataloğa git
          </Link>
        </Reveal>
      </div>
    </>
  );
}
