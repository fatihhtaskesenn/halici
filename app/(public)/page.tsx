import Link from "next/link";
import { ArrowUpRight, Award } from "lucide-react";
import { DemoBanner } from "@/components/layout/demo-banner";
import { CategoryIcon } from "@/components/product/category-icon";
import { CollectionIcon } from "@/components/product/collection-icon";
import { ProductCard } from "@/components/product/product-card";
import { Reveal } from "@/components/ui/reveal";
import {
  getBestSellers,
  getCategories,
  getCollectionsWithProducts,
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
  const [featured, categories, collections, bestSellers, totalCount] =
    await Promise.all([
      getFeaturedProducts(8),
      getCategories(),
      getCollectionsWithProducts(),
      getBestSellers(4),
      getTotalProductCount(),
    ]);

  return (
    <>
      {/* TAM EKRAN VİDEO HERO */}
      <section className="relative flex min-h-[84svh] w-full items-end overflow-hidden bg-ink sm:min-h-[92svh] lg:min-h-[100svh]">
        <video
          src={storeConfig.homeVideoUrl}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-label={`${storeConfig.name} ana sayfa videosu`}
          className="absolute inset-0 h-full w-full object-cover object-[68%_center] sm:object-[64%_center] lg:object-center"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-paper via-black/30 to-black/50 sm:via-black/20 sm:to-black/45"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/65 via-black/20 to-transparent"
        />

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-start justify-end px-5 pt-28 pb-10 sm:pt-32 sm:pb-20 lg:px-8">
          <h1
            className="rise max-w-2xl font-serif text-3xl leading-[1.08] tracking-tight text-white drop-shadow-sm sm:text-6xl lg:text-7xl"
            style={{ "--d": 150 } as React.CSSProperties}
          >
            Evlerinize Renk Katan Halılar
          </h1>
          <div
            className="rise mt-6 grid w-full grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-3"
            style={{ "--d": 350 } as React.CSSProperties}
          >
            <Link
              href="/urunler"
              className="inline-flex min-h-[44px] items-center justify-center border border-white/85 bg-white/95 px-3 py-3 text-center text-[11px] font-medium tracking-[0.14em] text-ink uppercase transition-colors duration-300 hover:bg-transparent hover:text-white sm:min-h-[46px] sm:px-7 sm:py-3.5 sm:text-xs sm:tracking-[0.2em]"
            >
              Halıları incele
            </Link>
            <Link
              href="/iletisim"
              className="inline-flex min-h-[44px] items-center justify-center border border-white/45 bg-white/[0.06] px-3 py-3 text-center text-[11px] font-medium tracking-[0.14em] text-white uppercase backdrop-blur-xs transition-colors duration-300 hover:border-white hover:bg-white/15 sm:min-h-[46px] sm:px-7 sm:py-3.5 sm:text-xs sm:tracking-[0.2em]"
            >
              Mağazayı ziyaret et
            </Link>
          </div>
        </div>
      </section>

      <DemoBanner />

      {/* KATEGORİLER */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-5 sm:pt-20 lg:px-8">
        <Reveal className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end sm:gap-3">
          <div>
            <p className="eyebrow">Koleksiyonlar</p>
            <h2 className="mt-2 font-serif text-xl tracking-tight text-chalk sm:mt-3 sm:text-3xl">
              Kategoriye göre keşfedin
            </h2>
          </div>
          <p className="text-[11px] tracking-wide text-muted sm:text-xs">
            Aradığınız alana uygun halı seçkileri
          </p>
        </Reveal>
        <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-8 sm:gap-4 lg:grid-cols-4">
          {categories.map((category, index) => (
            <li key={category.slug}>
              <Reveal delay={index * 70} className="h-full">
                <Link
                  href={`/kategori/${category.slug}`}
                  className="group flex h-full flex-col justify-between border border-line bg-white/[0.02] p-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-500/45 hover:bg-white/[0.045] sm:p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex size-8 items-center justify-center border border-white/10 bg-white/[0.03] text-brand-500 transition-colors duration-300 group-hover:border-brand-500/40 group-hover:text-brand-100 sm:size-10">
                      <CategoryIcon
                        slug={category.slug}
                        className="size-4 sm:size-5"
                      />
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      className="size-3.5 text-muted transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-500 sm:size-4"
                    />
                  </div>
                  <div className="mt-3.5 sm:mt-6">
                    <span className="block font-serif text-base leading-snug text-chalk transition-colors group-hover:text-white sm:text-xl">
                      {category.name}
                    </span>
                    <span className="mt-1 line-clamp-2 block text-[11px] leading-4 text-fog sm:mt-1.5 sm:line-clamp-none sm:text-xs sm:leading-5">
                      {category.description}
                    </span>
                  </div>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      {/* ÇOK SATANLAR (Ana Sayfada Öne Çıkan İlk Vitrin) */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-5 sm:pt-24 lg:px-8">
        <Reveal className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">En Çok Tercih Edilenler</p>
            <h2 className="mt-2 font-serif text-2xl tracking-tight text-chalk sm:mt-3 sm:text-4xl">
              Çok Satan Halılar
            </h2>
          </div>
          <Link
            href="/urunler?sirala=cok-satan"
            className="link-u text-[11px] font-medium tracking-[0.2em] text-chalk uppercase hover:text-brand-500"
          >
            Tümünü gör
          </Link>
        </Reveal>

        <div className="mt-6 grid grid-cols-2 gap-x-3.5 gap-y-10 sm:mt-8 sm:gap-x-5 sm:gap-y-12 lg:grid-cols-4">
          {bestSellers.map((product, index) => (
            <Reveal key={product.id} delay={(index % 4) * 70}>
              <div className="relative">
                <span className="pointer-events-none absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 border border-brand-500/50 bg-ink/85 px-2 py-0.5 text-[10px] font-medium tracking-wider text-brand-100 uppercase backdrop-blur-xs">
                  <Award aria-hidden className="size-3 text-brand-500" />
                  #{index + 1} Çok Satan
                </span>
                <ProductCard product={product} />
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ÖNE ÇIKANLAR */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-5 sm:pt-28 lg:px-8">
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
        <div className="mt-10 grid grid-cols-2 gap-x-3.5 gap-y-10 sm:mt-12 sm:gap-x-5 sm:gap-y-14 lg:grid-cols-4">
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

      {/* KOLEKSİYONLAR */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-5 sm:pt-24 lg:px-8">
        <Reveal className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Desen & Stil Serileri</p>
            <h2 className="mt-2 font-serif text-2xl tracking-tight text-chalk sm:mt-3 sm:text-4xl">
              Halı Koleksiyonları
            </h2>
          </div>
          <Link
            href="/koleksiyonlar"
            className="link-u text-[11px] font-medium tracking-[0.2em] text-chalk uppercase hover:text-brand-500"
          >
            Tümünü gör
          </Link>
        </Reveal>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 lg:grid-cols-4">
          {collections.map((col, idx) => (
            <Reveal key={col.slug} delay={idx * 70}>
              <Link
                href={`/koleksiyonlar#${col.slug}`}
                className="group block overflow-hidden border border-line bg-white/[0.02] transition-colors hover:border-brand-500/45"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-sand/75">
                  {col.coverImage && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={col.coverImage}
                      alt={col.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <span className="absolute right-2.5 bottom-2.5 border border-white/20 bg-black/50 px-2 py-0.5 text-[10px] text-white backdrop-blur-xs">
                    {col.products.length} model
                  </span>
                </div>
                <div className="p-3.5 sm:p-4">
                  <p className="text-[10px] tracking-[0.16em] text-brand-500 uppercase">
                    {col.subtitle}
                  </p>
                  <h3 className="mt-1 flex items-center gap-2 font-serif text-base text-chalk group-hover:text-white sm:text-lg">
                    <CollectionIcon
                      slug={col.slug}
                      className="size-4 text-brand-500/90"
                    />
                    <span>{col.name}</span>
                  </h3>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* NASIL ÇALIŞIR */}
      <section className="mt-16 border-y border-line bg-white/[0.025] sm:mt-28">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-5 sm:py-24 lg:px-8">
          <Reveal>
            <p className="eyebrow">Nasıl ilerler?</p>
            <h2 className="mt-3 max-w-xl font-serif text-2xl leading-tight tracking-tight text-chalk sm:mt-4 sm:text-5xl">
              Üç adımda halınıza ulaşın.
            </h2>
          </Reveal>
          <ol className="mt-8 grid grid-cols-2 gap-4 sm:mt-14 sm:gap-10 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className={index === 2 ? "col-span-2 md:col-span-1" : ""}
              >
                <Reveal delay={index * 150}>
                  <span className="font-serif text-3xl text-white/15 sm:text-6xl">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-2 border-t border-line pt-2.5 font-serif text-base text-chalk sm:mt-3 sm:pt-4 sm:text-2xl">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-fog sm:mt-2 sm:text-sm sm:leading-6">
                    {step.text}
                  </p>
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
