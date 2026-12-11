import type { Metadata } from "next";
import { ProductCard } from "@/components/product/product-card";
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
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-serif text-3xl text-stone-900">Halı kataloğu</h1>
      <div className="mt-6">
        <ProductFilterForm categories={categories} colors={colors} values={filters} />
      </div>

      <p className="mt-8 text-sm text-stone-600" aria-live="polite">
        {products.length} ürün listeleniyor
      </p>

      {products.length === 0 ? (
        <div className="mt-6 rounded-md border border-stone-200 bg-white p-8 text-center text-stone-700">
          Aradığınız kriterlere uygun ürün bulunamadı. Filtreleri değiştirip
          tekrar deneyebilirsiniz.
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
