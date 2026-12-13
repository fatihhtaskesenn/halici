import Link from "next/link";
import { MessageCircle, PhoneCall } from "lucide-react";
import { buildProductWhatsAppUrl } from "@/lib/whatsapp";
import { storeConfig } from "@/lib/store-config";
import type { Product } from "@/types/product";

export function WhatsAppButton({
  product,
  whatsappNumber,
}: {
  product: Product;
  whatsappNumber?: string;
}) {
  const url = buildProductWhatsAppUrl(
    product,
    whatsappNumber ?? storeConfig.whatsappNumber
  );

  if (!url) {
    return (
      <Link
        href="/iletisim"
        className="inline-flex w-full items-center justify-center gap-2.5 border border-white/25 bg-white/[0.06] px-7 py-4 text-xs font-medium tracking-[0.18em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-ink sm:w-auto"
      >
        <PhoneCall aria-hidden className="size-4" />
        Fiyat ve bilgi için iletişime geçin
      </Link>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex w-full items-center justify-center gap-2.5 border border-emerald-400/25 bg-emerald-700/90 px-7 py-4 text-xs font-medium tracking-[0.18em] text-white uppercase transition-colors hover:bg-emerald-600 sm:w-auto"
    >
      <MessageCircle aria-hidden className="size-5" />
      WhatsApp ile fiyat / bilgi sor
    </a>
  );
}
