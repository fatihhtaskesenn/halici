import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { StoreGallerySlider } from "@/components/store/store-gallery-slider";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Reveal } from "@/components/ui/reveal";
import { storeConfig } from "@/lib/store-config";

export const metadata: Metadata = {
  title: "Mağazamız",
  description: `${storeConfig.name} hakkında bilgi ve mağaza görselleri.`,
  alternates: { canonical: "/magazamiz" },
};

const PILLARS = [
  {
    title: "Seçilmiş Dokular",
    text: "Klasik madalyon desenlerden modern dokumalara ve kilimlere uzanan halı seçkisini bir arada sunuyoruz.",
  },
  {
    title: "Ölçü ve Renk Rehberliği",
    text: "Odanızın ölçüsüne, ışığına ve mobilyalarınıza uygun halıyı seçmeniz için mağazamızda ve WhatsApp üzerinden bilgi veriyoruz.",
  },
  {
    title: "Mağazada Yakından İnceleme",
    text: "Vitrinde beğendiğiniz halıların gerçek dokusunu ve renk tonunu fiziksel mağazamızda yakından görebilirsiniz.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Hakkımızda"
        title="Mağazamız ve Yaklaşımımız"
        description={`${storeConfig.name} olarak yaşam alanlarınıza karakter katan halıları özenle seçiyor, doğru halıya ulaşmanız için size eşlik ediyoruz.`}
        breadcrumbs={[{ label: "Ana Sayfa", href: "/" }, { label: "Mağazamız" }]}
      />

      {/* MAĞAZA GÖRSELLERİ SLAYT ALANI */}
      {storeConfig.storeGallery.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pt-16 lg:px-8 lg:pt-20">
          <Reveal className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Showroom</p>
              <h2 className="mt-3 font-serif text-3xl tracking-tight text-chalk sm:text-4xl">
                Mağazamızdan Kareler
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-fog">
              Geniş sergi alanımızda farklı koleksiyonları, askı ünitelerimizi ve
              dokuları gün ışığında yakından inceleyebilirsiniz.
            </p>
          </Reveal>
          <Reveal delay={120}>
            <StoreGallerySlider items={storeConfig.storeGallery} />
          </Reveal>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-24">
        <Reveal className="grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <BrandLogo variant="inline" inverted />
            <h2 className="mt-6 font-serif text-3xl leading-tight tracking-tight text-chalk sm:text-4xl">
              Halıyı yalnızca fotoğraftan değil, dokusuyla tanıyın.
            </h2>
          </div>

          <div className="lg:col-span-6 lg:pt-4">
            <p className="leading-7 text-fog">
              {storeConfig.name} dijital vitrininde güncel koleksiyonumuzu,
              ölçüleri ve fiyatları şeffaf biçimde inceleyebilir; beğendiğiniz
              model hakkında tek dokunuşla WhatsApp üzerinden bilgi sorabilir
              veya mağazamızı ziyaret edebilirsiniz.
            </p>
            <p className="mt-6 border border-amber-400/35 bg-amber-950/35 p-4 text-sm leading-6 text-amber-200/90">
              Bu sayfanın kurumsal tanıtım metni geçicidir. Mağaza kuruluş
              hikâyesi ve detaylı bilgiler mağaza ayarlarından güncellenecektir.
            </p>
          </div>
        </Reveal>
      </section>

      <section className="border-y border-line bg-white/[0.025]">
        <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <Reveal>
            <p className="eyebrow">Yaklaşımımız</p>
            <h2 className="mt-4 max-w-xl font-serif text-3xl leading-tight tracking-tight text-chalk sm:text-4xl">
              Neye önem veriyoruz?
            </h2>
          </Reveal>
          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {PILLARS.map((item, index) => (
              <li key={item.title}>
                <Reveal delay={index * 130}>
                  <span className="font-serif text-5xl text-white/15">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 border-t border-line pt-4 font-serif text-2xl text-chalk">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-fog">
                    {item.text}
                  </p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-20 lg:px-8">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-8 border border-line bg-sand/60 px-8 py-14 sm:px-14 md:flex-row md:items-center">
            <div>
              <p className="eyebrow">Koleksiyon</p>
              <h2 className="mt-3 max-w-xl font-serif text-3xl leading-tight tracking-tight text-chalk sm:text-4xl">
                Mağazamızdaki halı modellerini şimdi keşfedin.
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/urunler" className="btn-primary">
                Halıları incele
              </Link>
              <Link href="/iletisim" className="btn-outline">
                İletişim
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
