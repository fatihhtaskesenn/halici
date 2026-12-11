import Link from "next/link";
import { ProductCard } from "@/components/product/product-card";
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

  return (
    <>
      <section className="border-b border-stone-200 bg-brand-50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <h1 className="max-w-2xl font-serif text-4xl leading-tight text-stone-900 sm:text-5xl">
            {storeConfig.name}
          </h1>
          <p className="mt-4 max-w-xl text-lg text-stone-700">
            {storeConfig.tagline}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/urunler"
              className="rounded-md bg-brand-700 px-6 py-3 text-base font-medium text-white hover:bg-brand-800"
            >
              Halıları incele
            </Link>
            <Link
              href="/iletisim"
              className="rounded-md border border-stone-400 px-6 py-3 text-base font-medium text-stone-800 hover:bg-white"
            >
              Mağazayı ziyaret et
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14">
        <h2 className="font-serif text-2xl text-stone-900">Kategoriler</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <li key={category.slug}>
              <Link
                href={`/kategori/${category.slug}`}
                className="block h-full rounded-md border border-stone-200 bg-white p-4 hover:border-brand-600"
              >
                <span className="font-medium text-stone-900">{category.name}</span>
                <span className="mt-1 block text-sm text-stone-600">
                  {category.description}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14">
        <div className="flex items-end justify-between">
          <h2 className="font-serif text-2xl text-stone-900">Öne çıkan halılar</h2>
          <Link href="/urunler" className="text-sm text-brand-700 hover:underline">
            Tümünü gör
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </>
  );
}
