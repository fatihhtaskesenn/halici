import type { Metadata } from "next";
import { ProductCard } from "@/components/product/product-card";
import { Reveal } from "@/components/ui/reveal";
import { ProductFilterForm } from "@/components/product/product-filter-form";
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

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
      <p className="eyebrow">Koleksiyon</p>
      <h1 className="page-title mt-3">Halı kataloğu</h1>
      <div className="mt-10">
        <ProductFilterForm categories={categories} colors={colors} values={filters} />
      </div>

      <p className="mt-8 text-[11px] tracking-[0.18em] text-stone-600 uppercase" aria-live="polite">
        {products.length} ürün listeleniyor
      </p>

      {products.length === 0 ? (
        <div className="mt-6 border border-line p-10 text-center text-stone-700">
          Aradığınız kriterlere uygun ürün bulunamadı. Filtreleri değiştirip
          tekrar deneyebilirsiniz.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product, index) => (
            <Reveal key={product.id} delay={(index % 4) * 90}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
