import { formatCurrencyFromKurus } from "@/lib/format";

interface PriceProps {
  priceKurus: number;
  salePriceKurus?: number;
  size?: "md" | "lg";
}

export function Price({ priceKurus, salePriceKurus, size = "md" }: PriceProps) {
  const big = size === "lg";
  if (salePriceKurus !== undefined && salePriceKurus < priceKurus) {
    return (
      <p className="flex flex-wrap items-baseline gap-2">
        <span
          className={
            big
              ? "font-serif text-3xl text-brand-500"
              : "font-medium text-brand-500"
          }
        >
          {formatCurrencyFromKurus(salePriceKurus)}
        </span>
        <span className="text-sm text-muted line-through">
          {formatCurrencyFromKurus(priceKurus)}
        </span>
      </p>
    );
  }
  return (
    <p className={big ? "font-serif text-3xl text-chalk" : "font-medium text-chalk"}>
      {formatCurrencyFromKurus(priceKurus)}
    </p>
  );
}
