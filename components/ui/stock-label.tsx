import type { PublicStockStatus } from "@/types/common";
import { cn } from "@/lib/utils";

const LABELS: Record<PublicStockStatus, string> = {
  in_stock: "Stokta",
  out_of_stock: "Tükendi",
  ask_store: "Mağazaya sorun",
};

const STYLES: Record<PublicStockStatus, string> = {
  in_stock: "text-emerald-300/90",
  out_of_stock: "text-muted",
  ask_store: "text-amber-300/90",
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
