import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Price } from "@/components/ui/price";
import { RugPlaceholder } from "@/components/ui/rug-placeholder";
import { StockLabel } from "@/components/ui/stock-label";
import type { Product } from "@/types/product";

export function ProductCard({ product }: { product: Product }) {
  const image = product.images[0];
  return (
    <article className="group">
      <Link href={`/urunler/${product.slug}`} className="block">
        <div className="relative overflow-hidden border border-line bg-sand/75">
          <div className="transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image}
                alt={product.name}
                loading="lazy"
                className="aspect-[3/4] w-full object-cover"
              />
            ) : (
              <RugPlaceholder tone={product.tone} />
            )}
          </div>
          <div className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between border-t border-white/15 bg-ink/85 px-4 py-3 text-[11px] font-medium tracking-[0.2em] text-chalk uppercase backdrop-blur-md transition-transform duration-500 ease-out group-hover:translate-y-0 group-focus-visible:translate-y-0">
            İncele
            <ArrowRight aria-hidden className="size-4" />
          </div>
        </div>
        <div className="mt-4 space-y-1.5">
          <p className="text-[11px] tracking-[0.18em] text-muted uppercase">
            {product.widthCm} × {product.lengthCm} cm · {product.color}
          </p>
          <h3 className="font-serif text-xl leading-snug text-chalk transition-colors duration-300 group-hover:text-brand-500">
            {product.name}
          </h3>
          <div className="flex items-baseline justify-between gap-3 pt-1">
            <Price
              priceKurus={product.priceKurus}
              salePriceKurus={product.salePriceKurus}
            />
            <StockLabel status={product.stockStatus} />
          </div>
        </div>
      </Link>
    </article>
  );
}
