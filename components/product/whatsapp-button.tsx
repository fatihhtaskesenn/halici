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
        className="rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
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
      className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-emerald-700 px-5 py-3 text-base font-medium text-white hover:bg-emerald-800 sm:w-auto"
    >
      <MessageCircle aria-hidden className="size-5" />
      WhatsApp ile fiyat / bilgi sor
    </a>
  );
}
