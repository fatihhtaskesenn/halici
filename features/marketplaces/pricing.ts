import type {
  AdminProduct,
  MarketplaceConnection,
  SanitizedMarketplaceConnection,
} from "@/types/admin";

export interface MarketplaceOfferPreview {
  marketplaceSku: string;
  baseVitrinKurus: number;
  marketplacePriceKurus: number;
  estimatedCommissionKurus: number;
  estimatedNetPayoutKurus: number;
  sendableStockQty: number;
  isEligible: boolean;
}

/**
 * Bir halının belirli pazaryerindeki (Trendyol, Hepsiburada, N11 vb.)
 * komisyon + rulo kargo payı eklenmiş satış fiyatını ve güvenlik tamponu düşülmüş stok adedini hesaplar.
 */
export function calculateMarketplaceOffer(
  product: AdminProduct,
  mp: Pick<
    MarketplaceConnection,
    | "skuPrefix"
    | "priceMarkupPct"
    | "shippingFeeKurus"
    | "commissionRatePct"
    | "stockSafetyBuffer"
    | "onlyPublishedProducts"
  >
): MarketplaceOfferPreview {
  const baseVitrinKurus = product.salePriceKurus ?? product.priceKurus;
  const rawMarkedUp =
    baseVitrinKurus * (1 + mp.priceMarkupPct / 100) + mp.shippingFeeKurus;

  // Pazaryerine uygun olarak en yakın 10 TL'ye (1000 kuruş) yuvarla
  const marketplacePriceKurus = Math.max(
    100,
    Math.round(rawMarkedUp / 1000) * 1000
  );

  const estimatedCommissionKurus = Math.round(
    (marketplacePriceKurus * mp.commissionRatePct) / 100
  );
  const estimatedNetPayoutKurus =
    marketplacePriceKurus - estimatedCommissionKurus - mp.shippingFeeKurus;

  const isEligible =
    !product.isArchived && (!mp.onlyPublishedProducts || product.isPublished);

  const sendableStockQty = isEligible
    ? Math.max(0, product.stockQty - mp.stockSafetyBuffer)
    : 0;

  return {
    marketplaceSku: `${mp.skuPrefix}${product.sku}`,
    baseVitrinKurus,
    marketplacePriceKurus,
    estimatedCommissionKurus,
    estimatedNetPayoutKurus,
    sendableStockQty,
    isEligible,
  };
}

export function maskApiCredential(raw: string): string {
  if (!raw) return "";
  if (raw.length <= 4) return "••••";
  return `••••••••${raw.slice(-4)}`;
}

export function sanitizeMarketplace(
  mp: MarketplaceConnection
): SanitizedMarketplaceConnection {
  const { apiKey, apiSecret, ...rest } = mp;
  return {
    ...rest,
    maskedApiKey: maskApiCredential(apiKey),
    hasApiSecret: Boolean(apiSecret),
  };
}
