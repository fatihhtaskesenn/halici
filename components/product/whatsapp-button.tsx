import { MessageCircle } from "lucide-react";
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
      <div
        role="status"
        className="border border-amber-400/35 bg-amber-950/35 p-4 text-sm leading-6 text-amber-200/90"
      >
        Mağaza WhatsApp numarası henüz tanımlanmadı. Bu ürün hakkında bilgi
        almak için lütfen mağazamızı arayın veya ziyaret edin.
      </div>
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
