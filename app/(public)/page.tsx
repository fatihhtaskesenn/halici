import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DemoBanner } from "@/components/layout/demo-banner";
import { CategoryIcon } from "@/components/product/category-icon";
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
            className="rise mt-6 grid w-full grid-cols-1 gap-2.5 sm:mt-8 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-3"
            style={{ "--d": 350 } as React.CSSProperties}
          >
            <Link
              href="/urunler"
              className="inline-flex min-h-[46px] items-center justify-center border border-white/85 bg-white/95 px-7 py-3.5 text-xs font-medium tracking-[0.2em] text-ink uppercase transition-colors duration-300 hover:bg-transparent hover:text-white"
            >
              Halıları incele
            </Link>
            <Link
              href="/iletisim"
              className="inline-flex min-h-[46px] items-center justify-center border border-white/45 bg-white/[0.06] px-7 py-3.5 text-xs font-medium tracking-[0.2em] text-white uppercase backdrop-blur-xs transition-colors duration-300 hover:border-white hover:bg-white/15"
            >
              Mağazayı ziyaret et
            </Link>
          </div>
        </div>
      </section>

      <DemoBanner />

      {/* KATEGORİLER */}
      <section className="mx-auto max-w-7xl px-5 pt-20 lg:px-8">
        <Reveal className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Koleksiyonlar</p>
            <h2 className="mt-3 font-serif text-2xl tracking-tight text-chalk sm:text-3xl">
              Kategoriye göre keşfedin
            </h2>
          </div>
          <p className="text-xs tracking-wide text-muted">
            Aradığınız alana uygun halı seçkileri
          </p>
        </Reveal>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category, index) => (
            <li key={category.slug}>
              <Reveal delay={index * 70} className="h-full">
                <Link
                  href={`/kategori/${category.slug}`}
                  className="group flex h-full flex-col justify-between border border-line bg-white/[0.02] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-500/45 hover:bg-white/[0.045] sm:p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex size-10 items-center justify-center border border-white/10 bg-white/[0.03] text-brand-500 transition-colors duration-300 group-hover:border-brand-500/40 group-hover:text-brand-100">
                      <CategoryIcon slug={category.slug} />
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      className="size-4 text-muted transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-500"
                    />
                  </div>
                  <div className="mt-6">
                    <span className="block font-serif text-xl text-chalk transition-colors group-hover:text-white">
                      {category.name}
                    </span>
                    <span className="mt-1.5 block text-xs leading-5 text-fog">
                      {category.description}
                    </span>
                  </div>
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
