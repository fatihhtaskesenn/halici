import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { RugPlaceholder } from "@/components/ui/rug-placeholder";
import {
  getCategories,
  getFeaturedProducts,
} from "@/features/products/queries";
import { storeConfig } from "@/lib/store-config";

export default async function HomePage() {
  const [featured, categories] = await Promise.all([
    getFeaturedProducts(4),
    getCategories(),
  ]);
  const heroTone = featured[0]?.tone ?? "#7a2e2e";

  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-7xl items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-center px-5 py-16 sm:py-24 lg:col-span-6 lg:px-8 lg:py-32">
            <p className="eyebrow">Halı koleksiyonu</p>
            <h1 className="page-title mt-5 max-w-xl text-5xl sm:text-6xl">
              Evinize karakter katan halılar.
            </h1>
            <p className="mt-6 max-w-md text-lg leading-8 text-stone-700">
              {storeConfig.tagline}
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/urunler" className="btn-primary">
                Halıları incele
              </Link>
              <Link href="/iletisim" className="btn-outline">
                Mağazayı ziyaret et
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <RugPlaceholder
              tone={heroTone}
              ratio="aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[560px]"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-24 lg:px-8">
        <p className="eyebrow">Koleksiyonlar</p>
        <h2 className="mt-3 font-serif text-3xl tracking-tight text-ink sm:text-4xl">
          Kategoriye göre keşfedin
        </h2>
        <ul className="mt-10 border-t border-line">
          {categories.map((category, index) => (
            <li key={category.slug} className="border-b border-line">
              <Link
                href={`/kategori/${category.slug}`}
                className="group flex items-center gap-6 py-6 transition-colors hover:bg-sand/60 sm:px-4"
              >
                <span className="w-8 font-serif text-sm text-stone-500">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="flex-1">
                  <span className="block font-serif text-2xl text-ink transition-colors group-hover:text-brand-600">
                    {category.name}
                  </span>
                  <span className="mt-1 block text-sm text-stone-600">
                    {category.description}
                  </span>
                </span>
                <ArrowUpRight
                  aria-hidden
                  className="size-6 text-stone-400 transition-all group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-brand-600"
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-24 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Seçkimiz</p>
            <h2 className="mt-3 font-serif text-3xl tracking-tight text-ink sm:text-4xl">
              Öne çıkan halılar
            </h2>
          </div>
          <Link
            href="/urunler"
            className="border-b border-ink pb-0.5 text-[11px] font-medium tracking-[0.2em] text-ink uppercase hover:border-brand-600 hover:text-brand-600"
          >
            Tümünü gör
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="mx-auto mt-24 max-w-7xl px-5 lg:px-8">
        <div className="bg-sand px-6 py-14 text-center sm:px-12">
          <p className="eyebrow">Mağazamızda</p>
          <h2 className="mx-auto mt-3 max-w-2xl font-serif text-3xl tracking-tight text-ink sm:text-4xl">
            Halıları yakından görmek ve fiyat almak için bize ulaşın.
          </h2>
          <div className="mt-8 flex justify-center">
            <Link href="/iletisim" className="btn-primary">
              İletişim ve konum
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
