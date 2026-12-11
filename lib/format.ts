import type { CurrencyCode, KurusAmount } from "@/types/common";

const TR_LOCALE = "tr-TR";

/**
 * Kuruş (tam sayı) cinsinden tutarı Türkiye para biçiminde (varsayılan TRY / ₺) formatlar.
 * Örnek: 125000 -> "₺1.250,00"
 */
export function formatCurrencyFromKurus(
  amountInKurus: KurusAmount,
  currency: CurrencyCode = "TRY"
): string {
  const safeKurus = Number.isFinite(amountInKurus) ? Math.trunc(amountInKurus) : 0;
  const amount = safeKurus / 100;

  return new Intl.NumberFormat(TR_LOCALE, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * TL cinsinden ondalıklı kullanıcı girdisini güvenli biçimde tam sayı kuruşa çevirir.
 */
export function tlToKurus(amountInTl: number): KurusAmount {
  if (!Number.isFinite(amountInTl)) {
    return 0;
  }
  return Math.round(amountInTl * 100);
}

/**
 * Sayıları Türkiye biçiminde (binlik ayırıcı nokta, ondalık virgül) formatlar.
 */
export function formatNumberTR(value: number): string {
  return new Intl.NumberFormat(TR_LOCALE).format(value);
}

/**
 * Tarihi Türkiye biçiminde (GG.AA.YYYY) formatlar.
 */
export function formatDateTR(date: Date | string): string {
  const parsed = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(parsed.getTime())) {
    return "-";
  }
  return new Intl.DateTimeFormat(TR_LOCALE, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(parsed);
}
