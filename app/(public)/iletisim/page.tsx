import type { Metadata } from "next";
import Link from "next/link";
import { Clock, ExternalLink, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { getEffectiveStoreConfig } from "@/features/settings/queries";
import {
  buildCallableTelHref,
  buildGeneralWhatsAppUrl,
} from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "İletişim ve Konum",
  description: "Mağaza adresi, telefon, çalışma saatleri ve harita.",
  alternates: { canonical: "/iletisim" },
};

export default async function ContactPage() {
  const storeConfig = await getEffectiveStoreConfig();
  const whatsapp = buildGeneralWhatsAppUrl(storeConfig.whatsappNumber);
  const telHref = buildCallableTelHref(storeConfig.phone);

  return (
    <>
      <PageHero
        eyebrow="Ziyaret Edin"
        title="İletişim ve Mağaza Konumu"
        description="Halılarımızı yakından görmek, ölçü danışmak veya fiyat bilgisi almak için mağazamıza uğrayabilir ya da doğrudan bize ulaşabilirsiniz."
        breadcrumbs={[{ label: "Ana Sayfa", href: "/" }, { label: "İletişim" }]}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-5 sm:py-16 lg:px-8 lg:py-24">
        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 lg:gap-8">
          <Reveal className="border border-line bg-sand/55 p-4 sm:p-8">
            <div className="flex items-center gap-2 text-brand-500 sm:gap-3">
              <MapPin aria-hidden className="size-4 sm:size-5" />
              <span className="text-[10px] font-medium tracking-[0.16em] uppercase sm:text-[11px] sm:tracking-[0.2em]">
                Mağaza Adresi
              </span>
            </div>
            <h2 className="mt-3 font-serif text-lg text-chalk sm:mt-4 sm:text-2xl">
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
                    className="link-u mt-5 inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.18em] text-brand-500 uppercase"
                  >
                    Google Haritalar&apos;da aç
                    <ExternalLink aria-hidden className="size-3.5" />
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
            className="border border-white/20 bg-white/[0.04] p-4 backdrop-blur-xs sm:p-8"
          >
            <div className="flex items-center gap-2 text-brand-500 sm:gap-3">
              <MessageCircle aria-hidden className="size-4 sm:size-5" />
              <span className="text-[10px] font-medium tracking-[0.16em] uppercase sm:text-[11px] sm:tracking-[0.2em]">
                Doğrudan İletişim
              </span>
            </div>
            <h2 className="mt-3 font-serif text-lg text-chalk sm:mt-4 sm:text-2xl">
              Telefon & WhatsApp
            </h2>

            <div className="mt-6 flex flex-col gap-3">
              {storeConfig.phone && telHref ? (
                <a href={telHref} className="btn-primary">
                  <Phone aria-hidden className="size-4" />
                  {storeConfig.phone}
                </a>
              ) : storeConfig.phone ? (
                <div className="flex items-center border border-white/15 bg-white/[0.03] px-4 py-3 text-sm text-chalk">
                  <span className="inline-flex items-center gap-2 font-mono">
                    <Phone aria-hidden className="size-4 text-brand-500" />
                    {storeConfig.phone}
                  </span>
                </div>
              ) : null}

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
          </Reveal>

          <Reveal
            delay={220}
            className="col-span-2 border border-line bg-sand/55 p-4 sm:p-8 lg:col-span-1"
          >
            <div className="flex items-center gap-2 text-brand-500 sm:gap-3">
              <Clock aria-hidden className="size-4 sm:size-5" />
              <span className="text-[10px] font-medium tracking-[0.16em] uppercase sm:text-[11px] sm:tracking-[0.2em]">
                Ziyaret Saatleri
              </span>
            </div>
            <h2 className="mt-3 font-serif text-lg text-chalk sm:mt-4 sm:text-2xl">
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

        {/* HARİTA BÖLÜMÜ (GAZİANTEP) */}
        {storeConfig.mapEmbedUrl && (
          <Reveal className="mt-14">
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow">Harita</p>
                <h2 className="mt-2 font-serif text-2xl text-chalk sm:text-3xl">
                  Mağaza Konumu — Gaziantep
                </h2>
              </div>
              {storeConfig.mapUrl && (
                <a
                  href={storeConfig.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-u inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.18em] text-chalk uppercase hover:text-brand-500"
                >
                  Büyük haritada görüntüle
                  <ExternalLink aria-hidden className="size-3.5" />
                </a>
              )}
            </div>
            <div className="overflow-hidden border border-line bg-sand/60">
              <iframe
                src={storeConfig.mapEmbedUrl}
                title="Halıcı mağaza konumu — Gaziantep"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[280px] w-full border-0 contrast-[0.95] grayscale-[0.2] sm:h-[440px]"
              />
            </div>
          </Reveal>
        )}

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
