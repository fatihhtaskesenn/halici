import type { Metadata } from "next";
import Link from "next/link";
import { Award } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { ProductCard } from "@/components/product/product-card";
import { Reveal } from "@/components/ui/reveal";
import { getBestSellers } from "@/features/products/queries";

export const metadata: Metadata = {
  title: "Çok Satanlar",
  description:
    "Mağazamızda müşterilerimizin en çok tercih ettiği ve en çok satan halı modelleri.",
  alternates: { canonical: "/cok-satanlar" },
};

export default async function BestSellersPage() {
  const bestSellers = await getBestSellers(16);

  return (
    <>
      <PageHero
        eyebrow="En Çok Tercih Edilenler"
        title="Çok Satan Halılar"
        description="Mağazamızda ve vitrinde müşterilerimizin en çok beğendiği, salonlardan koridorlara en sık tercih edilen modeller."
        breadcrumbs={[
          { label: "Ana Sayfa", href: "/" },
          { label: "Çok Satanlar" },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-5 sm:py-16 lg:px-8">
        <div className="grid grid-cols-2 gap-x-3.5 gap-y-10 sm:gap-x-5 sm:gap-y-14 lg:grid-cols-4">
          {bestSellers.map((product, index) => (
            <Reveal key={product.id} delay={(index % 4) * 70}>
              <div className="relative">
                {index < 4 && (
                  <span className="pointer-events-none absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 border border-brand-500/50 bg-ink/85 px-2 py-0.5 text-[10px] font-medium tracking-wider text-brand-100 uppercase backdrop-blur-xs">
                    <Award aria-hidden className="size-3 text-brand-500" />
                    #{index + 1} Çok Satan
                  </span>
                )}
                <ProductCard product={product} />
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-14 flex justify-center">
          <Link href="/urunler" className="btn-outline">
            Tüm halı kataloğunu incele
          </Link>
        </Reveal>
      </div>
    </>
  );
}
