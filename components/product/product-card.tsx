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
        <div className="overflow-hidden bg-stone-100">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt={product.name}
              loading="lazy"
              className="aspect-[4/5] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <RugPlaceholder tone={product.tone} />
          )}
        </div>
        <div className="mt-3 space-y-1">
          <h3 className="font-serif text-lg leading-snug text-stone-900 group-hover:text-brand-700">
            {product.name}
          </h3>
          <p className="text-sm text-stone-600">
            {product.widthCm} × {product.lengthCm} cm · {product.color}
          </p>
          <Price
            priceKurus={product.priceKurus}
            salePriceKurus={product.salePriceKurus}
          />
          <StockLabel status={product.stockStatus} />
        </div>
      </Link>
    </article>
  );
}
