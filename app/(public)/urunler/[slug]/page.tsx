import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/page-hero";
import { ProductCard } from "@/components/product/product-card";
import { WhatsAppButton } from "@/components/product/whatsapp-button";
import { Price } from "@/components/ui/price";
import { Reveal } from "@/components/ui/reveal";
import { RugPlaceholder } from "@/components/ui/rug-placeholder";
import { StockLabel } from "@/components/ui/stock-label";
import { getEffectiveStoreConfig } from "@/features/settings/queries";
import {
  getCategoryBySlug,
  getProductBySlug,
  getProducts,
  getRelatedProducts,
} from "@/features/products/queries";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Ürün bulunamadı" };
  return {
    title: product.name,
    description: `${product.name} — ${product.widthCm} × ${product.lengthCm} cm, ${product.color}. Fiyat ve bilgi için bize ulaşın.`,
    alternates: { canonical: `/urunler/${product.slug}` },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [category, related, config] = await Promise.all([
    getCategoryBySlug(product.categorySlug),
    getRelatedProducts(product),
    getEffectiveStoreConfig(),
  ]);

  const specs: [string, string | undefined][] = [
    ["Ürün kodu", product.code],
    ["Ölçü", `${product.widthCm} × ${product.lengthCm} cm`],
    ["Renk", product.color],
    ["Desen", product.pattern],
    ["Malzeme", product.material],
    ["Marka / koleksiyon", product.brand],
    ["Kategori", category?.name],
  ];

  return (
    <>
      <PageHero
        compact
        eyebrow={`${category?.name ?? "Halı"} · ${product.code}`}
        title={product.name}
        breadcrumbs={[
          { label: "Ana Sayfa", href: "/" },
          { label: "Halılar", href: "/urunler" },
          ...(category
            ? [{ label: category.name, href: `/kategori/${category.slug}` }]
            : []),
          { label: product.name },
        ]}
      />

      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="space-y-4 lg:col-span-7">
            {product.images.length > 0 ? (
              product.images.map((src, index) => (
                <div
                  key={src}
                  className="overflow-hidden border border-line bg-sand/70 p-3 sm:p-5"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={`${product.name} — fotoğraf ${index + 1}`}
                    loading={index === 0 ? "eager" : "lazy"}
                    className="w-full object-cover"
                  />
                </div>
              ))
            ) : (
              <RugPlaceholder tone={product.tone} ratio="aspect-[4/5]" />
            )}
          </div>

          <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
            <p className="eyebrow">
              {product.widthCm} × {product.lengthCm} cm · {product.color}
            </p>
            <h2 className="mt-3 font-serif text-3xl leading-tight text-chalk">
              {product.name}
            </h2>

            <div className="mt-6 flex items-baseline justify-between gap-4 border-y border-line py-5">
              <Price
                size="lg"
                priceKurus={product.priceKurus}
                salePriceKurus={product.salePriceKurus}
              />
              <StockLabel status={product.stockStatus} />
            </div>

            <p className="mt-6 leading-7 text-fog">{product.description}</p>

            <dl className="mt-6 divide-y divide-line border-y border-line text-sm">
              {specs
                .filter((row): row is [string, string] => Boolean(row[1]))
                .map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 py-3">
                    <dt className="text-[11px] tracking-[0.16em] text-muted uppercase">
                      {label}
                    </dt>
                    <dd className="text-right font-medium text-chalk">{value}</dd>
                  </div>
                ))}
            </dl>

            <div className="mt-8">
              <WhatsAppButton
                product={product}
                whatsappNumber={config.whatsappNumber}
              />
              <p className="mt-4 text-xs leading-5 text-muted">
                Butona tıkladığınızda WhatsApp, ürün bilgilerini içeren hazır bir
                mesajla açılır. Mesaj sizin cihazınızdan siz gönderdiğinizde
                iletilir.
              </p>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-24 border-t border-line pt-16">
            <Reveal className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Beğenebilirsiniz</p>
                <h2 className="mt-3 font-serif text-3xl tracking-tight text-chalk sm:text-4xl">
                  Benzer halılar
                </h2>
              </div>
              {category && (
                <Link
                  href={`/kategori/${category.slug}`}
                  className="link-u text-[11px] font-medium tracking-[0.2em] text-chalk uppercase hover:text-brand-500"
                >
                  Kategorideki tümü
                </Link>
              )}
            </Reveal>
            <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3">
              {related.map((p, index) => (
                <Reveal key={p.id} delay={index * 100}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
