import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { WhatsAppButton } from "@/components/product/whatsapp-button";
import { Price } from "@/components/ui/price";
import { RugPlaceholder } from "@/components/ui/rug-placeholder";
import { StockLabel } from "@/components/ui/stock-label";
import { ProductCard } from "@/components/product/product-card";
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

  const [category, related] = await Promise.all([
    getCategoryBySlug(product.categorySlug),
    getRelatedProducts(product),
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
    <div className="mx-auto max-w-6xl px-4 py-10">
      <nav aria-label="Konum" className="text-sm text-stone-600">
        <Link href="/urunler" className="hover:text-brand-700">
          Halılar
        </Link>
        {category && (
          <>
            {" / "}
            <Link href={`/kategori/${category.slug}`} className="hover:text-brand-700">
              {category.name}
            </Link>
          </>
        )}
      </nav>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div className="space-y-3">
          {product.images.length > 0 ? (
            product.images.map((src, index) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={src}
                src={src}
                alt={`${product.name} — fotoğraf ${index + 1}`}
                loading={index === 0 ? "eager" : "lazy"}
                className="w-full object-cover"
              />
            ))
          ) : (
            <RugPlaceholder tone={product.tone} />
          )}
        </div>

        <div>
          <h1 className="font-serif text-3xl text-stone-900">{product.name}</h1>
          <div className="mt-4">
            <Price
              size="lg"
              priceKurus={product.priceKurus}
              salePriceKurus={product.salePriceKurus}
            />
          </div>
          <div className="mt-2">
            <StockLabel status={product.stockStatus} />
          </div>

          <p className="mt-6 leading-7 text-stone-700">{product.description}</p>

          <dl className="mt-6 divide-y divide-stone-200 border-y border-stone-200 text-sm">
            {specs
              .filter((row): row is [string, string] => Boolean(row[1]))
              .map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-stone-600">{label}</dt>
                  <dd className="text-right font-medium text-stone-900">{value}</dd>
                </div>
              ))}
          </dl>

          <div className="mt-8">
            <WhatsAppButton product={product} />
            <p className="mt-3 text-xs text-stone-500">
              Butona tıkladığınızda WhatsApp, ürün bilgilerini içeren hazır bir
              mesajla açılır. Mesaj sizin cihazınızdan siz gönderdiğinizde
              iletilir.
            </p>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-serif text-2xl text-stone-900">Benzer halılar</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
