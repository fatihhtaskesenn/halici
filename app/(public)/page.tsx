import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { Reveal } from "@/components/ui/reveal";
import { RugPlaceholder } from "@/components/ui/rug-placeholder";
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
  const heroProduct = featured[0];
  const accentProduct = featured[1];
  const heroImage = heroProduct?.images[0];
  const accentImage = accentProduct?.images[0];
  const heroTone = heroProduct?.tone ?? "#7a2e2e";
  const accentTone = accentProduct?.tone ?? "#4a7a9b";

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-28">
          <div className="lg:col-span-6">
            <p className="eyebrow rise" style={{ "--d": 100 } as React.CSSProperties}>
              Halı koleksiyonu
            </p>
            <h1
              className="display rise mt-7"
              style={{ "--d": 250 } as React.CSSProperties}
            >
              Evinize karakter katan{" "}
              <em className="text-brand-600 italic">halılar.</em>
            </h1>
            <p
              className="rise mt-8 max-w-md text-lg leading-8 text-stone-700"
              style={{ "--d": 450 } as React.CSSProperties}
            >
              {storeConfig.tagline}
            </p>
            <div
              className="rise mt-10 flex flex-wrap gap-3"
              style={{ "--d": 600 } as React.CSSProperties}
            >
              <Link href="/urunler" className="btn-primary">
                Halıları incele
              </Link>
              <Link href="/iletisim" className="btn-outline">
                Mağazayı ziyaret et
              </Link>
            </div>
          </div>

          <div
            className="rise relative lg:col-span-6"
            style={{ "--d": 350 } as React.CSSProperties}
          >
            {/* ofset çerçeve */}
            <div
              aria-hidden
              className="absolute -top-4 -right-4 hidden h-full w-full border border-brand-600/60 sm:block"
            />
            <div className="mask-in relative overflow-hidden bg-sand" style={{ "--d": 500 } as React.CSSProperties}>
              {heroImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={heroImage}
                  alt={heroProduct?.name ?? "Öne çıkan halı"}
                  loading="eager"
                  className="aspect-[4/5] w-full object-cover"
                />
              ) : (
                <RugPlaceholder tone={heroTone} ratio="aspect-[4/5]" />
              )}
            </div>
            <div
              className="rise absolute -bottom-6 -left-4 hidden w-40 overflow-hidden border-4 border-paper bg-sand shadow-md sm:block lg:-left-10 lg:w-48"
              style={{ "--d": 900 } as React.CSSProperties}
            >
              {accentImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={accentImage}
                  alt={accentProduct?.name ?? "Koleksiyon detayı"}
                  loading="eager"
                  className="aspect-square w-full object-cover"
                />
              ) : (
                <RugPlaceholder tone={accentTone} label="Demo" ratio="aspect-square" />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* KATEGORİLER */}
      <section className="mx-auto max-w-7xl px-5 pt-28 lg:px-8">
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
                  className="group flex items-center gap-6 py-8 transition-all duration-500 hover:bg-sand/70 hover:pl-4 sm:gap-10"
                >
                  <span className="w-10 font-serif text-lg text-stone-400 transition-colors duration-500 group-hover:text-brand-600">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1">
                    <span className="block font-serif text-3xl text-ink sm:text-4xl">
                      {category.name}
                    </span>
                    <span className="mt-1.5 block text-sm text-stone-600">
                      {category.description}
                    </span>
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className="mr-2 size-8 text-stone-400 transition-all duration-500 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-brand-600"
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
            className="link-u text-[11px] font-medium tracking-[0.2em] text-ink uppercase hover:text-brand-600"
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
      <section className="mt-28 bg-ink text-white">
        <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
          <Reveal>
            <p className="eyebrow !text-brand-100">Nasıl ilerler?</p>
            <h2 className="mt-4 max-w-xl font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
              Üç adımda halınıza ulaşın.
            </h2>
          </Reveal>
          <ol className="mt-14 grid gap-10 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <Reveal delay={index * 150}>
                  <span className="font-serif text-6xl text-white/20">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 border-t border-white/20 pt-4 font-serif text-2xl">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-white/70">{step.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* KAPANIŞ */}
      <section className="mx-auto max-w-7xl px-5 pt-28 lg:px-8">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-8 border border-line bg-sand px-8 py-14 sm:px-14 md:flex-row md:items-center">
            <h2 className="max-w-xl font-serif text-3xl leading-tight tracking-tight text-ink sm:text-4xl">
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
