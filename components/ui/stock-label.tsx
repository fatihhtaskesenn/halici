import type { PublicStockStatus } from "@/types/common";
import { cn } from "@/lib/utils";

const LABELS: Record<PublicStockStatus, string> = {
  in_stock: "Stokta",
  out_of_stock: "Tükendi",
  ask_store: "Mağazaya sorun",
};

const STYLES: Record<PublicStockStatus, string> = {
  in_stock: "text-emerald-800",
  out_of_stock: "text-stone-500",
  ask_store: "text-amber-800",
};

export function StockLabel({ status }: { status: PublicStockStatus }) {
  return (
    <span
      className={cn(
        "text-[11px] font-medium tracking-[0.14em] uppercase",
        STYLES[status]
      )}
    >
      {LABELS[status]}
    </span>
  );
}
