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
          className={big ? "text-2xl font-semibold text-brand-700" : "font-semibold text-brand-700"}
        >
          {formatCurrencyFromKurus(salePriceKurus)}
        </span>
        <span className="text-sm text-stone-500 line-through">
          {formatCurrencyFromKurus(priceKurus)}
        </span>
      </p>
    );
  }
  return (
    <p className={big ? "text-2xl font-semibold text-stone-900" : "font-semibold text-stone-900"}>
      {formatCurrencyFromKurus(priceKurus)}
    </p>
  );
}
