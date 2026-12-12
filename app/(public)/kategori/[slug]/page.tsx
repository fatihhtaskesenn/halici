import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/page-hero";
import { CategoryIcon } from "@/components/product/category-icon";
import { ProductCard } from "@/components/product/product-card";
import { Reveal } from "@/components/ui/reveal";
import {
  getCategories,
  getCategoryBySlug,
  getProducts,
} from "@/features/products/queries";
import { cn } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Kategori bulunamadı" };
  return {
    title: category.name,
    description: category.description,
    alternates: { canonical: `/kategori/${category.slug}` },
  };
}

export default async function CategoryPage({ params }: { params: Params }) {
  const { slug } = await params;
  const [category, allCategories] = await Promise.all([
    getCategoryBySlug(slug),
    getCategories(),
  ]);
  if (!category) notFound();

  const products = await getProducts({ kategori: category.slug });

  return (
    <>
      <PageHero
        eyebrow="Kategori Seçkisi"
        title={category.name}
        description={category.description}
        breadcrumbs={[
          { label: "Ana Sayfa", href: "/" },
          { label: "Halılar", href: "/urunler" },
          { label: category.name },
        ]}
      >
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden">
          <Link
            href="/urunler"
            className="shrink-0 border border-white/25 bg-white/[0.03] px-4 py-2 text-[11px] font-medium tracking-[0.2em] text-fog uppercase transition-colors hover:border-white/70 hover:text-white"
          >
            Tüm Halılar
          </Link>
          {allCategories.map((cat) => {
            const active = cat.slug === category.slug;
            return (
              <Link
                key={cat.slug}
                href={`/kategori/${cat.slug}`}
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
        <p className="border-b border-line pb-4 text-[11px] tracking-[0.18em] text-muted uppercase">
          {products.length} ürün listeleniyor
        </p>

        {products.length === 0 ? (
          <div className="mt-10 border border-line bg-sand/50 p-10 text-center text-fog">
            Bu kategoride şu an listelenen ürün yok.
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
