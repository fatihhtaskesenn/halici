import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DemoBanner } from "@/components/layout/demo-banner";
import { ProductCard } from "@/components/product/product-card";
import { Reveal } from "@/components/ui/reveal";
import {
  getCategories,
  getFeaturedProducts,
  getTotalProductCount,
} from "@/features/products/queries";
import { storeConfig } from "@/lib/store-config";

const STEPS = [
  {
    title: "Halıyı seçin",
    text: "Kataloğu kategori, renk ve fiyata göre filtreleyerek inceleyin.",
  },
  {
    title: "Fiyat ve bilgi sorun",
    text: "Ürün sayfasındaki WhatsApp butonu, ürün bilgileriyle hazır bir mesaj açar.",
  },
  {
    title: "Mağazada görün",
    text: "Halıyı yakından görmek için mağazamızı ziyaret edin.",
  },
];

export default async function HomePage() {
  const [featured, categories, totalCount] = await Promise.all([
    getFeaturedProducts(8),
    getCategories(),
    getTotalProductCount(),
  ]);

  return (
    <>
      {/* TAM EKRAN VİDEO HERO */}
      <section className="relative flex min-h-[100svh] w-full items-end overflow-hidden bg-ink">
        <video
          src={storeConfig.homeVideoUrl}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-label={`${storeConfig.name} ana sayfa videosu`}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-paper via-black/20 to-black/45"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/65 via-black/20 to-transparent"
        />

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-start justify-end px-5 pt-32 pb-14 sm:pb-20 lg:px-8">
          <h1
            className="rise max-w-2xl font-serif text-4xl leading-[1.06] tracking-tight text-white drop-shadow-sm sm:text-6xl lg:text-7xl"
            style={{ "--d": 150 } as React.CSSProperties}
          >
            Evlerinize Renk Katan Halılar
          </h1>
          <div
            className="rise mt-8 flex flex-wrap items-center gap-3"
            style={{ "--d": 350 } as React.CSSProperties}
          >
            <Link
              href="/urunler"
              className="inline-flex items-center justify-center border border-white/85 bg-white/95 px-7 py-3.5 text-xs font-medium tracking-[0.2em] text-ink uppercase transition-colors duration-300 hover:bg-transparent hover:text-white"
            >
              Halıları incele
            </Link>
            <Link
              href="/iletisim"
              className="inline-flex items-center justify-center border border-white/45 bg-white/[0.04] px-7 py-3.5 text-xs font-medium tracking-[0.2em] text-white uppercase backdrop-blur-xs transition-colors duration-300 hover:border-white hover:bg-white/15"
            >
              Mağazayı ziyaret et
            </Link>
          </div>
        </div>
      </section>

      <DemoBanner />

      {/* KATEGORİLER */}
      <section className="mx-auto max-w-7xl px-5 pt-24 lg:px-8">
        <Reveal>
          <p className="eyebrow">Koleksiyonlar</p>
          <h2 className="page-title mt-4">Kategoriye göre keşfedin</h2>
        </Reveal>
        <ul className="mt-12 border-t border-line">
          {categories.map((category, index) => (
            <li key={category.slug} className="border-b border-line">
              <Reveal delay={index * 80}>
                <Link
                  href={`/kategori/${category.slug}`}
                  className="group flex items-center gap-6 py-8 transition-all duration-500 hover:bg-white/[0.03] hover:pl-4 sm:gap-10"
                >
                  <span className="w-10 font-serif text-lg text-muted transition-colors duration-500 group-hover:text-brand-500">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1">
                    <span className="block font-serif text-3xl text-chalk transition-colors group-hover:text-white sm:text-4xl">
                      {category.name}
                    </span>
                    <span className="mt-1.5 block text-sm text-fog">
                      {category.description}
                    </span>
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className="mr-2 size-8 text-muted transition-all duration-500 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-brand-500"
                  />
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      {/* ÖNE ÇIKANLAR */}
      <section className="mx-auto max-w-7xl px-5 pt-28 lg:px-8">
        <Reveal className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Seçkimiz</p>
            <h2 className="page-title mt-4">Öne çıkan halılar</h2>
          </div>
          <Link
            href="/urunler"
            className="link-u text-[11px] font-medium tracking-[0.2em] text-chalk uppercase hover:text-brand-500"
          >
            Tümünü gör ({totalCount})
          </Link>
        </Reveal>
        <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-14 lg:grid-cols-4">
          {featured.map((product, index) => (
            <Reveal key={product.id} delay={(index % 4) * 90}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-14 flex justify-center">
          <Link href="/urunler" className="btn-outline">
            Tüm {totalCount} halıyı incele
          </Link>
        </Reveal>
      </section>

      {/* NASIL ÇALIŞIR */}
      <section className="mt-28 border-y border-line bg-white/[0.025]">
        <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
          <Reveal>
            <p className="eyebrow">Nasıl ilerler?</p>
            <h2 className="mt-4 max-w-xl font-serif text-4xl leading-tight tracking-tight text-chalk sm:text-5xl">
              Üç adımda halınıza ulaşın.
            </h2>
          </Reveal>
          <ol className="mt-14 grid gap-10 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <Reveal delay={index * 150}>
                  <span className="font-serif text-6xl text-white/15">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 border-t border-line pt-4 font-serif text-2xl text-chalk">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-fog">{step.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* KAPANIŞ */}
      <section className="mx-auto max-w-7xl px-5 pt-24 lg:px-8">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-8 border border-line bg-sand/60 px-8 py-14 backdrop-blur-xs sm:px-14 md:flex-row md:items-center">
            <h2 className="max-w-xl font-serif text-3xl leading-tight tracking-tight text-chalk sm:text-4xl">
              Halıları yakından görmek ve fiyat almak için bize ulaşın.
            </h2>
            <Link href="/iletisim" className="btn-primary shrink-0">
              İletişim ve konum
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
