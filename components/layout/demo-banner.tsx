"use client";

import { usePathname } from "next/navigation";
import { storeConfig } from "@/lib/store-config";

interface DemoBannerProps {
  /** Ana sayfa hero altında doğrudan göstermek için kullanılır. */
  inline?: boolean;
}

export function DemoBanner({ inline = false }: DemoBannerProps) {
  const pathname = usePathname();
  if (!storeConfig.isDemo) return null;
  // Ana sayfada üstteki şeffaf navigasyonu bozmamak için banner hero altında gösterilir.
  if (!inline && pathname === "/") return null;

  return (
    <div className="bg-ink px-4 py-2 text-center text-[11px] tracking-wide text-white/80">
      Geliştirme aşaması — görünen ürün, fiyat ve görseller{" "}
      <strong className="font-medium text-white">demo örnek veridir</strong>.
    </div>
  );
}
