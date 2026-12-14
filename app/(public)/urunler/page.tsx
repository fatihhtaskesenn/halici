import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { CategoryPills } from "@/components/product/category-pills";
import { ProductCard } from "@/components/product/product-card";
import { ProductFilterForm } from "@/components/product/product-filter-form";
import { Reveal } from "@/components/ui/reveal";
import {
  getAvailableColors,
  getCategories,
  getProducts,
} from "@/features/products/queries";
import type { ProductFilters, ProductSort } from "@/types/product";

export const metadata: Metadata = {
  title: "Halı Kataloğu",
  description: "Tüm halı modellerimizi inceleyin, filtreleyin ve fiyat sorun.",
  alternates: { canonical: "/urunler" },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function single(value: string | string[] | undefined): string | undefined {
  const v = Array.isArray(value) ? value[0] : value;
  return v && v.trim() ? v.trim().slice(0, 80) : undefined;
}

function parseSort(value: string | undefined): ProductSort | undefined {
  return value === "cok-satan" ||
    value === "fiyat-artan" ||
    value === "fiyat-azalan"
    ? value
    : undefined;
}

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const filters: ProductFilters = {
    q: single(params.q),
    kategori: single(params.kategori),
    renk: single(params.renk),
    sirala: parseSort(single(params.sirala)),
  };

  const [products, categories, colors] = await Promise.all([
    getProducts(filters),
    getCategories(),
    getAvailableColors(),
  ]);

  const activeCategory = categories.find((c) => c.slug === filters.kategori);

  return (
    <>
      <PageHero
        eyebrow="Koleksiyon"
        title={activeCategory ? activeCategory.name : "Halı Kataloğu"}
        description={
          activeCategory
            ? activeCategory.description
            : "Yaşam alanlarınıza doku ve karakter katan tüm halı seçkimizi kategori, renk ve fiyata göre keşfedin."
        }
        breadcrumbs={[{ label: "Ana Sayfa", href: "/" }, { label: "Halılar" }]}
      >
        <CategoryPills
          categories={categories}
          activeSlug={filters.kategori}
          mode="catalog"
        />
      </PageHero>

      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
        <ProductFilterForm
          categories={categories}
          colors={colors}
          values={filters}
        />

        <div className="mt-8 flex items-center justify-between border-b border-line pb-4">
          <p
            className="text-[11px] tracking-[0.18em] text-muted uppercase"
            aria-live="polite"
          >
            {products.length} ürün listeleniyor
          </p>
          {(filters.q || filters.kategori || filters.renk || filters.sirala) && (
            <Link
              href="/urunler"
              className="link-u text-[11px] font-medium tracking-[0.18em] text-brand-500 uppercase"
            >
              Filtreleri sıfırla
            </Link>
          )}
        </div>

        {products.length === 0 ? (
          <div className="mt-10 border border-line bg-sand/50 p-12 text-center">
            <p className="font-serif text-2xl text-chalk">
              Aradığınız kriterlere uygun halı bulunamadı.
            </p>
            <p className="mt-2 text-sm text-fog">
              Filtreleri temizleyerek tüm koleksiyonu yeniden görüntüleyebilirsiniz.
            </p>
            <div className="mt-6">
              <Link href="/urunler" className="btn-primary">
                Tüm halıları göster
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-x-3.5 gap-y-10 sm:mt-10 sm:gap-x-5 sm:gap-y-14 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product, index) => (
              <Reveal key={product.id} delay={(index % 4) * 90}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
