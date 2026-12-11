import { formatCurrencyFromKurus } from "@/lib/format";
import type { Product } from "@/types/product";

/**
 * Telefon numarasını wa.me için uluslararası rakam biçimine çevirir.
 * Geçersizse null döner (bozuk bağlantı üretilmez).
 * Türkiye varsayımı: 05xx..., 5xx... veya +90 5xx... biçimleri desteklenir.
 */
export function normalizeWhatsAppNumber(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return null;

  let normalized = digits;
  if (digits.startsWith("00")) {
    normalized = digits.slice(2);
  } else if (digits.startsWith("0") && digits.length === 11) {
    normalized = `90${digits.slice(1)}`;
  } else if (digits.length === 10) {
    normalized = `90${digits}`;
  }

  return normalized.length >= 11 && normalized.length <= 15 ? normalized : null;
}

export function buildProductWhatsAppMessage(product: Product): string {
  const price = formatCurrencyFromKurus(
    product.salePriceKurus ?? product.priceKurus
  );
  return [
    "Merhaba, aşağıdaki ürün hakkında bilgi ve fiyat almak istiyorum:",
    `Ürün: ${product.name}`,
    `Ürün kodu: ${product.code}`,
    `Ölçü: ${product.widthCm} × ${product.lengthCm} cm`,
    `Site fiyatı: ${price}`,
  ].join("\n");
}

/**
 * Ürün için WhatsApp bağlantısı üretir. Numara veya ürün bilgisi eksik/geçersizse null döner.
 */
export function buildProductWhatsAppUrl(
  product: Product | undefined,
  storeNumber: string
): string | null {
  if (!product || !product.name || !product.code) return null;
  const number = normalizeWhatsAppNumber(storeNumber);
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(
    buildProductWhatsAppMessage(product)
  )}`;
}

export function buildGeneralWhatsAppUrl(storeNumber: string): string | null {
  const number = normalizeWhatsAppNumber(storeNumber);
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(
    "Merhaba, mağazanız hakkında bilgi almak istiyorum."
  )}`;
}
