import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/page-hero";
import { CategoryPills } from "@/components/product/category-pills";
import { ProductCard } from "@/components/product/product-card";
import { Reveal } from "@/components/ui/reveal";
import {
  getCategories,
  getCategoryBySlug,
  getProducts,
} from "@/features/products/queries";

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
        <CategoryPills
          categories={allCategories}
          activeSlug={category.slug}
          mode="category"
        />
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
