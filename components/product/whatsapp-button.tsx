import { MessageCircle } from "lucide-react";
import { buildProductWhatsAppUrl } from "@/lib/whatsapp";
import { storeConfig } from "@/lib/store-config";
import type { Product } from "@/types/product";

export function WhatsAppButton({ product }: { product: Product }) {
  const url = buildProductWhatsAppUrl(product, storeConfig.whatsappNumber);

  if (!url) {
    return (
      <div
        role="status"
        className="border border-amber-400 bg-amber-50 p-4 text-sm leading-6 text-amber-900"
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
      className="inline-flex w-full items-center justify-center gap-2.5 bg-emerald-800 px-7 py-4 text-xs font-medium tracking-[0.18em] text-white uppercase transition-colors hover:bg-emerald-900 sm:w-auto"
    >
      <MessageCircle aria-hidden className="size-5" />
      WhatsApp ile fiyat / bilgi sor
    </a>
  );
}
