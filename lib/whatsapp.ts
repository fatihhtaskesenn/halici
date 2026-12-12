import { formatCurrencyFromKurus } from "@/lib/format";
import type { Product } from "@/types/product";

/**
 * Yer tutucu (ör. 000 alan kodu veya tamamı sıfır abone numarası) olup olmadığını denetler.
 */
function isPlaceholderDigits(internationalDigits: string): boolean {
  // Türkiye (+90) numaralarında alan kodu 0 ile başlayamaz (ör. 90 000 ...)
  if (internationalDigits.startsWith("900")) return true;
  // Son 7 hanesi tamamen sıfır olan örnek/geçersiz numaraları reddet
  if (/0{7,}$/.test(internationalDigits)) return true;
  return false;
}

/**
 * Telefon numarasını uluslararası rakam biçimine çevirir.
 * Eksik, geçersiz veya yer tutucu (ör. +90 (000) 000 00 00) ise null döner.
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

  if (normalized.length < 11 || normalized.length > 15) {
    return null;
  }

  if (isPlaceholderDigits(normalized)) {
    return null;
  }

  return normalized;
}

/**
 * Gerçek ve aranabilir bir telefon numarasıysa `tel:+...` bağlantısı döner;
 * geçersiz/yer tutucu numara ise bozuk bağlantı üretmemek için `null` döner.
 */
export function buildCallableTelHref(raw: string): string | null {
  const normalized = normalizeWhatsAppNumber(raw);
  if (!normalized) return null;
  return `tel:+${normalized}`;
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
