import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { CategoryIcon } from "@/components/product/category-icon";
import { ProductCard } from "@/components/product/product-card";
import { ProductFilterForm } from "@/components/product/product-filter-form";
import { Reveal } from "@/components/ui/reveal";
import {
  getAvailableColors,
  getCategories,
  getProducts,
} from "@/features/products/queries";
import { cn } from "@/lib/utils";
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
  return value === "fiyat-artan" || value === "fiyat-azalan" ? value : undefined;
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
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden">
          <Link
            href="/urunler"
            className={cn(
              "shrink-0 border px-4 py-2 text-[11px] font-medium tracking-[0.2em] uppercase transition-colors",
              !filters.kategori
                ? "border-chalk bg-chalk text-ink"
                : "border-white/25 bg-white/[0.03] text-fog hover:border-white/70 hover:text-white"
            )}
          >
            Tümü
          </Link>
          {categories.map((cat) => {
            const active = filters.kategori === cat.slug;
            return (
              <Link
                key={cat.slug}
                href={`/urunler?kategori=${encodeURIComponent(cat.slug)}`}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 border px-4 py-2 text-[11px] font-medium tracking-[0.2em] uppercase transition-colors",
                  active
                    ? "border-chalk bg-chalk text-ink"
                    : "border-white/25 bg-white/[0.03] text-fog hover:border-white/70 hover:text-white"
                )}
              >
                <CategoryIcon slug={cat.slug} className="size-3.5" />
                {cat.name}
              </Link>
            );
          })}
        </div>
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
