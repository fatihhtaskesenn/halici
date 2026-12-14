import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { CollectionIcon } from "@/components/product/collection-icon";
import { ProductCard } from "@/components/product/product-card";
import { Reveal } from "@/components/ui/reveal";
import { getCollectionsWithProducts } from "@/features/products/queries";

export const metadata: Metadata = {
  title: "Koleksiyonlar",
  description:
    "Klasik madalyon, modern soyut, geometrik ve bohem halı koleksiyonlarımızı inceleyin.",
  alternates: { canonical: "/koleksiyonlar" },
};

export default async function CollectionsPage() {
  const collections = await getCollectionsWithProducts();

  return (
    <>
      <PageHero
        eyebrow="Seriler & Desenler"
        title="Halı Koleksiyonlarımız"
        description="Tarzınıza ve yaşam alanınıza göre özenle gruplanmış halı serilerimizi keşfedin."
        breadcrumbs={[
          { label: "Ana Sayfa", href: "/" },
          { label: "Koleksiyonlar" },
        ]}
      >
        <nav
          aria-label="Koleksiyon hızlı geçiş"
          className="flex flex-wrap items-center gap-1.5 sm:gap-2"
        >
          {collections.map((col) => (
            <a
              key={col.slug}
              href={`#${col.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-3 py-1.5 text-[11px] font-medium text-fog transition-colors hover:border-brand-500/50 hover:bg-white/[0.07] hover:text-white sm:px-3.5 sm:text-xs"
            >
              <CollectionIcon
                slug={col.slug}
                className="size-3.5 text-brand-500"
              />
              <span>{col.name}</span>
              <span className="text-[10px] text-muted">
                ({col.products.length})
              </span>
            </a>
          ))}
        </nav>
      </PageHero>

      <div className="mx-auto max-w-7xl space-y-20 px-4 py-12 sm:px-5 sm:py-16 lg:px-8">
        {collections.map((col) => (
          <section
            key={col.slug}
            id={col.slug}
            className="scroll-mt-28 space-y-6 border-b border-line pb-16 last:border-b-0 last:pb-0"
          >
            <Reveal className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow">{col.subtitle}</p>
                <h2 className="mt-2 flex items-center gap-2.5 font-serif text-2xl tracking-tight text-chalk sm:text-3xl">
                  <span className="inline-flex size-8 items-center justify-center border border-white/15 bg-white/[0.03] text-brand-500">
                    <CollectionIcon slug={col.slug} className="size-4" />
                  </span>
                  {col.name}
                </h2>
                <p className="mt-1.5 max-w-2xl text-xs leading-5 text-fog sm:text-sm sm:leading-6">
                  {col.description}
                </p>
              </div>
              <span className="shrink-0 text-[11px] tracking-[0.18em] text-muted uppercase">
                {col.products.length} halı modeli
              </span>
            </Reveal>

            <div className="grid grid-cols-2 gap-x-3.5 gap-y-10 sm:gap-x-5 sm:gap-y-12 lg:grid-cols-4">
              {col.products.slice(0, 8).map((product, index) => (
                <Reveal key={product.id} delay={(index % 4) * 70}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>

            {col.products.length > 8 && (
              <div className="pt-2">
                <Link
                  href="/urunler"
                  className="link-u text-[11px] font-medium tracking-[0.2em] text-chalk uppercase hover:text-brand-500"
                >
                  Tüm {col.products.length} modeli katalogda gör →
                </Link>
              </div>
            )}
          </section>
        ))}
      </div>
    </>
  );
}
