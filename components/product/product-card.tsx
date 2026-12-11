import Link from "next/link";
import { Price } from "@/components/ui/price";
import { RugPlaceholder } from "@/components/ui/rug-placeholder";
import { StockLabel } from "@/components/ui/stock-label";
import type { Product } from "@/types/product";

export function ProductCard({ product }: { product: Product }) {
  const image = product.images[0];
  return (
    <article className="group">
      <Link href={`/urunler/${product.slug}`} className="block">
        <div className="overflow-hidden bg-sand">
          <div className="transition-transform duration-500 ease-out group-hover:scale-[1.03]">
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
        </div>
        <div className="mt-4 space-y-1.5 border-t border-line pt-3">
          <p className="text-[11px] tracking-[0.18em] text-stone-500 uppercase">
            {product.widthCm} × {product.lengthCm} cm · {product.color}
          </p>
          <h3 className="font-serif text-xl leading-snug text-ink transition-colors group-hover:text-brand-600">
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
