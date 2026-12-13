"use client";

import { useActionState, useMemo, useState } from "react";
import {
  Calculator,
  CheckCircle2,
  Download,
  KeyRound,
  Link2,
  PauseCircle,
  PlayCircle,
  Settings2,
  ShieldCheck,
  Sparkles,
  Truck,
  Unplug,
  X,
} from "lucide-react";
import {
  disconnectMarketplaceAction,
  saveMarketplaceConnectionAction,
  toggleMarketplaceActiveAction,
  type MarketplaceActionResult,
} from "@/features/marketplaces/actions";
import {
  formatCurrencyFromKurus,
  formatDateTR,
  tlToKurus,
} from "@/lib/format";
import type {
  MarketplacePlatformId,
  SanitizedMarketplaceConnection,
} from "@/types/admin";

export interface MarketplacePreviewProduct {
  id: string;
  sku: string;
  name: string;
  categoryName: string;
  widthCm: number;
  lengthCm: number;
  color: string;
  priceKurus: number;
  salePriceKurus?: number;
  /** Yalnızca owner oturumunda gönderilir */
  costKurus?: number;
  stockQty: number;
  isPublished: boolean;
  image?: string;
}

const PLATFORM_BADGE: Record<MarketplacePlatformId, string> = {
  trendyol: "TY",
  hepsiburada: "HB",
  n11: "n11",
  amazon_tr: "AMZ",
  ciceksepeti: "ÇS",
};

const SHIPPING_PRESETS = [
  "Rulo Halı Korumalı Ambalaj (15-30 Desi)",
  "Büyük Salon Halısı Lojistik (30+ Desi)",
  "Yolluk & Kilim Standart Paket (5-15 Desi)",
  "Mağaza Özel Kargo Anlaşması",
];

const initialActionState: MarketplaceActionResult = { ok: false, message: "" };

const inputCls =
  "w-full border border-white/20 bg-[#13171e] px-3 py-2 text-base text-white placeholder:text-muted focus:border-brand-500 focus:outline-none sm:text-xs";
const labelCls =
  "mb-1 block text-[11px] font-medium tracking-wider text-fog uppercase";

function computePreview(
  product: MarketplacePreviewProduct,
  cfg: {
    skuPrefix: string;
    commissionRatePct: number;
    priceMarkupPct: number;
    shippingFeeKurus: number;
    stockSafetyBuffer: number;
    onlyPublishedProducts: boolean;
  }
) {
  const baseVitrinKurus = product.salePriceKurus ?? product.priceKurus;
  const rawMarkedUp =
    baseVitrinKurus * (1 + cfg.priceMarkupPct / 100) + cfg.shippingFeeKurus;
  const marketplacePriceKurus = Math.max(
    100,
    Math.round(rawMarkedUp / 1000) * 1000
  );
  const commissionKurus = Math.round(
    (marketplacePriceKurus * cfg.commissionRatePct) / 100
  );
  const netPayoutKurus =
    marketplacePriceKurus - commissionKurus - cfg.shippingFeeKurus;
  const isEligible = !cfg.onlyPublishedProducts || product.isPublished;
  const sendableStock = isEligible
    ? Math.max(0, product.stockQty - cfg.stockSafetyBuffer)
    : 0;

  return {
    marketplaceSku: `${cfg.skuPrefix}${product.sku}`,
    baseVitrinKurus,
    marketplacePriceKurus,
    commissionKurus,
    netPayoutKurus,
    sendableStock,
    isEligible,
  };
}

function MarketplaceConfigStudio({
  mp,
  products,
  isOwner,
  onClose,
}: {
  mp: SanitizedMarketplaceConnection;
  products: MarketplacePreviewProduct[];
  isOwner: boolean;
  onClose: () => void;
}) {
  const [state, formAction, isPending] = useActionState(
    saveMarketplaceConnectionAction,
    initialActionState
  );

  const [storeTitle, setStoreTitle] = useState(
    mp.storeTitle || "Halıcı Gaziantep Mağazası"
  );
  const [sellerId, setSellerId] = useState(mp.sellerId);
  const [apiKey, setApiKey] = useState("");
  const [apiSecret, setApiSecret] = useState("");

  const [commissionRatePct, setCommissionRatePct] = useState(
    mp.commissionRatePct
  );
  const [priceMarkupPct, setPriceMarkupPct] = useState(mp.priceMarkupPct);
  const [shippingFeeTl, setShippingFeeTl] = useState(
    Math.round(mp.shippingFeeKurus / 100)
  );
  const [stockSafetyBuffer, setStockSafetyBuffer] = useState(
    mp.stockSafetyBuffer
  );
  const [prepTimeDays, setPrepTimeDays] = useState(mp.prepTimeDays);
  const [shippingTemplate, setShippingTemplate] = useState(
    mp.shippingTemplate || SHIPPING_PRESETS[0]
  );
  const [skuPrefix, setSkuPrefix] = useState(mp.skuPrefix);
  const [autoSyncStock, setAutoSyncStock] = useState(mp.autoSyncStock);
  const [autoSyncPrice, setAutoSyncPrice] = useState(mp.autoSyncPrice);
  const [onlyPublishedProducts, setOnlyPublishedProducts] = useState(
    mp.onlyPublishedProducts
  );

  const [previewProductId, setPreviewProductId] = useState(
    products[0]?.id ?? ""
  );

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === previewProductId) ?? products[0],
    [products, previewProductId]
  );

  const liveOffer = useMemo(() => {
    if (!selectedProduct) return null;
    return computePreview(selectedProduct, {
      skuPrefix,
      commissionRatePct: Number(commissionRatePct) || 0,
      priceMarkupPct: Number(priceMarkupPct) || 0,
      shippingFeeKurus: tlToKurus(Number(shippingFeeTl) || 0),
      stockSafetyBuffer: Math.max(0, Number(stockSafetyBuffer) || 0),
      onlyPublishedProducts,
    });
  }, [
    selectedProduct,
    skuPrefix,
    commissionRatePct,
    priceMarkupPct,
    shippingFeeTl,
    stockSafetyBuffer,
    onlyPublishedProducts,
  ]);

  const fillQuickSampleCredentials = () => {
    const code = mp.platform.toUpperCase().slice(0, 3);
    if (!sellerId) setSellerId(`HLC-${code}-27410`);
    setApiKey(`${mp.platform}_key_halici_27gzt901`);
    setApiSecret(`${mp.platform}_sec_98f4c12a77b3e0d5`);
  };

  return (
    <section
      aria-label={`${mp.displayName} hesap bağlantı ve özelleştirme paneli`}
      className="border-2 bg-[#171c23] p-5 shadow-2xl sm:p-6"
      style={{ borderColor: mp.accentHex }}
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <span
            className="flex size-11 shrink-0 items-center justify-center font-mono text-sm font-bold text-white"
            style={{ backgroundColor: mp.accentHex }}
          >
            {PLATFORM_BADGE[mp.platform]}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-serif text-2xl text-white">
                {mp.displayName} Hesap Bağla & Özelleştir
              </h3>
              <span className="border border-white/15 bg-white/[0.04] px-2 py-0.5 text-[10px] tracking-wider text-fog uppercase">
                Halı Lojistik & Komisyon Motoru
              </span>
            </div>
            <p className="mt-0.5 text-xs text-fog">
              API kimlik bilgilerini, kategori komisyonunu, rulo halı kargo
              farkını ve dükkan stok koruma tamponunu bu kanal için özelleştirin.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1 border border-white/15 px-3 py-1.5 text-xs text-fog hover:bg-white/10 hover:text-white"
        >
          <X aria-hidden className="size-3.5" />
          Kapat
        </button>
      </div>

      {state.message && (
        <div
          role="status"
          className={`mt-4 border p-3.5 text-xs ${
            state.ok
              ? "border-emerald-400/40 bg-emerald-950/40 text-emerald-200"
              : "border-red-400/40 bg-red-950/40 text-red-200"
          }`}
        >
          {state.message}
        </div>
      )}

      {!isOwner ? (
        <div className="mt-4 border border-white/15 bg-[#13171e] p-4 text-xs text-fog">
          Pazaryeri API anahtarlarını ve komisyon kurallarını yalnızca{" "}
          <strong className="text-white">Mağaza Sahibi</strong> rolü
          değiştirebilir.
        </div>
      ) : (
        <form
          action={formAction}
          className="mt-5 grid gap-6 lg:grid-cols-12"
        >
          <input type="hidden" name="platform" value={mp.platform} />

          {/* Sol 7 Sütun: API + Halı Fiyat & Stok Kuralları */}
          <div className="space-y-5 lg:col-span-7">
            {/* 1. API ve Mağaza Kimliği */}
            <div className="space-y-4 border border-white/10 bg-[#1b2028] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-white uppercase">
                  <KeyRound
                    aria-hidden
                    className="size-3.5"
                    style={{ color: mp.accentHex }}
                  />
                  1. {mp.displayName} Satıcı & API Kimlik Bilgileri
                </span>

                <button
                  type="button"
                  onClick={fillQuickSampleCredentials}
                  className="inline-flex items-center gap-1 border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[11px] text-fog hover:bg-white/10 hover:text-white"
                >
                  <Sparkles aria-hidden className="size-3 text-brand-500" />
                  Test Bilgileriyle Hızlı Doldur
                </button>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label htmlFor={`storeTitle-${mp.platform}`} className={labelCls}>
                    Pazaryeri Mağaza Adı *
                  </label>
                  <input
                    id={`storeTitle-${mp.platform}`}
                    name="storeTitle"
                    required
                    value={storeTitle}
                    onChange={(e) => setStoreTitle(e.target.value)}
                    placeholder="Ör: Halıcı Gaziantep"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label htmlFor={`sellerId-${mp.platform}`} className={labelCls}>
                    {mp.sellerIdLabel} *
                  </label>
                  <input
                    id={`sellerId-${mp.platform}`}
                    name="sellerId"
                    required
                    value={sellerId}
                    onChange={(e) => setSellerId(e.target.value)}
                    placeholder="Ör: 482910"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label htmlFor={`apiKey-${mp.platform}`} className={labelCls}>
                    {mp.apiKeyLabel} {mp.maskedApiKey ? "(Kayıtlı)" : "*"}
                  </label>
                  <input
                    id={`apiKey-${mp.platform}`}
                    name="apiKey"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder={
                      mp.maskedApiKey
                        ? `Kayıtlı: ${mp.maskedApiKey} (değiştirmek için yazın)`
                        : "API anahtarınızı yapıştırın"
                    }
                    className={inputCls}
                  />
                </div>

                <div>
                  <label htmlFor={`apiSecret-${mp.platform}`} className={labelCls}>
                    {mp.apiSecretLabel} {mp.hasApiSecret ? "(Kayıtlı)" : "*"}
                  </label>
                  <input
                    id={`apiSecret-${mp.platform}`}
                    name="apiSecret"
                    type="password"
                    value={apiSecret}
                    onChange={(e) => setApiSecret(e.target.value)}
                    placeholder={
                      mp.hasApiSecret
                        ? "•••••••••••• (korunuyor)"
                        : "Gizli anahtarınızı girin"
                    }
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            {/* 2. Halı Fiyatlandırma, Komisyon ve Rulo Kargo Motoru */}
            <div className="space-y-4 border border-white/10 bg-[#1b2028] p-4">
              <div className="border-b border-white/10 pb-2.5">
                <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-white uppercase">
                  <Calculator
                    aria-hidden
                    className="size-3.5"
                    style={{ color: mp.accentHex }}
                  />
                  2. Halı Komisyon, Fiyat Farkı ve Rulo Kargo Kuralı
                </span>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-4">
                <div>
                  <label
                    htmlFor={`commission-${mp.platform}`}
                    className={labelCls}
                  >
                    Komisyon (%)
                  </label>
                  <input
                    id={`commission-${mp.platform}`}
                    name="commissionRatePct"
                    type="number"
                    step="0.5"
                    min={0}
                    max={60}
                    value={commissionRatePct}
                    onChange={(e) =>
                      setCommissionRatePct(Number(e.target.value))
                    }
                    className={inputCls}
                  />
                </div>

                <div>
                  <label htmlFor={`markup-${mp.platform}`} className={labelCls}>
                    Fiyat Farkı (+%)
                  </label>
                  <input
                    id={`markup-${mp.platform}`}
                    name="priceMarkupPct"
                    type="number"
                    step="0.5"
                    min={-30}
                    max={200}
                    value={priceMarkupPct}
                    onChange={(e) => setPriceMarkupPct(Number(e.target.value))}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label
                    htmlFor={`shipping-${mp.platform}`}
                    className={labelCls}
                  >
                    Rulo Kargo Payı (₺)
                  </label>
                  <input
                    id={`shipping-${mp.platform}`}
                    name="shippingFeeTl"
                    type="number"
                    step="10"
                    min={0}
                    max={50000}
                    value={shippingFeeTl}
                    onChange={(e) => setShippingFeeTl(Number(e.target.value))}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label htmlFor={`prefix-${mp.platform}`} className={labelCls}>
                    SKU Ön Eki
                  </label>
                  <input
                    id={`prefix-${mp.platform}`}
                    name="skuPrefix"
                    maxLength={12}
                    value={skuPrefix}
                    onChange={(e) => setSkuPrefix(e.target.value.toUpperCase())}
                    placeholder="TY-"
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            {/* 3. Dükkan Stok Tamponu ve Kargo Hazırlık Özelleştirmesi */}
            <div className="space-y-4 border border-white/10 bg-[#1b2028] p-4">
              <div className="border-b border-white/10 pb-2.5">
                <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-white uppercase">
                  <Truck
                    aria-hidden
                    className="size-3.5"
                    style={{ color: mp.accentHex }}
                  />
                  3. Dükkan Stoku Koruma & Kargo Şablonu
                </span>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-3">
                <div>
                  <label htmlFor={`buffer-${mp.platform}`} className={labelCls}>
                    Dükkan Güvenlik Stoku
                  </label>
                  <input
                    id={`buffer-${mp.platform}`}
                    name="stockSafetyBuffer"
                    type="number"
                    min={0}
                    max={100}
                    value={stockSafetyBuffer}
                    onChange={(e) =>
                      setStockSafetyBuffer(Number(e.target.value))
                    }
                    className={inputCls}
                  />
                  <p className="mt-1 text-[10px] text-muted">
                    Dükkanda en az bu kadar adet kalınca pazaryerinde stok 0
                    gösterilir.
                  </p>
                </div>

                <div>
                  <label htmlFor={`prep-${mp.platform}`} className={labelCls}>
                    Hazırlık Süresi (Gün)
                  </label>
                  <input
                    id={`prep-${mp.platform}`}
                    name="prepTimeDays"
                    type="number"
                    min={0}
                    max={30}
                    value={prepTimeDays}
                    onChange={(e) => setPrepTimeDays(Number(e.target.value))}
                    className={inputCls}
                  />
                  <p className="mt-1 text-[10px] text-muted">
                    Overlok kontrolü ve rulo ambalajlama süresi.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor={`template-${mp.platform}`}
                    className={labelCls}
                  >
                    Desi / Kargo Şablonu
                  </label>
                  <input
                    id={`template-${mp.platform}`}
                    name="shippingTemplate"
                    list={`shipping-presets-${mp.platform}`}
                    value={shippingTemplate}
                    onChange={(e) => setShippingTemplate(e.target.value)}
                    className={inputCls}
                  />
                  <datalist id={`shipping-presets-${mp.platform}`}>
                    {SHIPPING_PRESETS.map((preset) => (
                      <option key={preset} value={preset} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="grid gap-2.5 border-t border-white/10 pt-3 text-xs">
                <label className="inline-flex cursor-pointer items-center gap-2.5 text-fog hover:text-white">
                  <input
                    type="checkbox"
                    name="autoSyncStock"
                    checked={autoSyncStock}
                    onChange={(e) => setAutoSyncStock(e.target.checked)}
                    className="size-4 accent-brand-600"
                  />
                  <span>
                    Dükkanda POS satışı veya stok çıkışı yapıldığında{" "}
                    <strong className="text-white">{mp.displayName}</strong>{" "}
                    stok adedini otomatik düşür
                  </span>
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2.5 text-fog hover:text-white">
                  <input
                    type="checkbox"
                    name="autoSyncPrice"
                    checked={autoSyncPrice}
                    onChange={(e) => setAutoSyncPrice(e.target.checked)}
                    className="size-4 accent-brand-600"
                  />
                  <span>
                    Vitrin fiyatı değiştiğinde komisyon ve kargo kurallarına göre
                    kanal fiyatını otomatik güncelle
                  </span>
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2.5 text-fog hover:text-white">
                  <input
                    type="checkbox"
                    name="onlyPublishedProducts"
                    checked={onlyPublishedProducts}
                    onChange={(e) => setOnlyPublishedProducts(e.target.checked)}
                    className="size-4 accent-brand-600"
                  />
                  <span>
                    Yalnızca web vitrininde &quot;Yayında&quot; olan halıları bu
                    pazaryerine aktar
                  </span>
                </label>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={isPending}
                className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold tracking-[0.14em] text-white uppercase transition-opacity hover:opacity-95 disabled:opacity-50"
                style={{ backgroundColor: mp.accentHex }}
              >
                <Link2 aria-hidden className="size-4" />
                {isPending
                  ? "Kaydediliyor..."
                  : `${mp.displayName} Hesabını Bağla ve Kuralları Kaydet`}
              </button>

              {mp.isConnected && (
                <a
                  href={`/api/admin/pazaryeri-aktar?platform=${mp.platform}`}
                  className="inline-flex items-center gap-2 border border-white/20 bg-white/[0.05] px-4 py-3 text-xs font-medium text-white hover:bg-white/10"
                >
                  <Download aria-hidden className="size-3.5 text-brand-500" />
                  {mp.displayName} CSV Katalog İndir
                </a>
              )}
            </div>
          </div>

          {/* Sağ 5 Sütun: Canlı Halı Fiyat & Net Hakediş Simülatörü */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 space-y-4 border border-white/15 bg-[#13171e] p-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <p
                    className="text-[10px] font-semibold tracking-[0.2em] uppercase"
                    style={{ color: mp.accentHex }}
                  >
                    Canlı Hakediş Simülatörü
                  </p>
                  <h4 className="mt-0.5 font-serif text-lg text-white">
                    Halı Bazlı Fiyat & Stok Önizlemesi
                  </h4>
                </div>
                <ShieldCheck aria-hidden className="size-5 text-emerald-400" />
              </div>

              <div>
                <label
                  htmlFor={`sim-product-${mp.platform}`}
                  className={labelCls}
                >
                  Örnek Halı Seçin
                </label>
                <select
                  id={`sim-product-${mp.platform}`}
                  value={previewProductId}
                  onChange={(e) => setPreviewProductId(e.target.value)}
                  className={inputCls}
                >
                  {products.slice(0, 25).map((p) => (
                    <option key={p.id} value={p.id} className="bg-[#13171e]">
                      {p.sku} — {p.name} ({p.widthCm}×{p.lengthCm} cm · Stok:{" "}
                      {p.stockQty})
                    </option>
                  ))}
                </select>
              </div>

              {selectedProduct && liveOffer && (
                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between border border-white/10 bg-[#1b2028] px-3 py-2">
                    <span className="text-muted">Pazaryeri Ürün Kodu</span>
                    <code className="font-mono font-semibold text-white">
                      {liveOffer.marketplaceSku}
                    </code>
                  </div>

                  <div className="space-y-2 border border-white/10 bg-[#1b2028] p-3.5">
                    <div className="flex justify-between text-fog">
                      <span>Mağaza / Web Vitrin Fiyatı</span>
                      <span className="tabular-nums">
                        {formatCurrencyFromKurus(liveOffer.baseVitrinKurus)}
                      </span>
                    </div>
                    <div className="flex justify-between text-fog">
                      <span>
                        Kanal Fiyat Farkı ({priceMarkupPct >= 0 ? "+" : ""}
                        {priceMarkupPct}%) + Rulo Kargo
                      </span>
                      <span className="tabular-nums">
                        +
                        {formatCurrencyFromKurus(
                          Math.max(
                            0,
                            liveOffer.marketplacePriceKurus -
                              liveOffer.baseVitrinKurus
                          )
                        )}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between border-t border-white/10 pt-2.5">
                      <span className="font-semibold text-white">
                        {mp.displayName} Satış Fiyatı
                      </span>
                      <span
                        className="font-serif text-xl font-semibold tabular-nums"
                        style={{ color: mp.accentHex }}
                      >
                        {formatCurrencyFromKurus(
                          liveOffer.marketplacePriceKurus
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 border border-white/10 bg-[#1b2028] p-3.5">
                    <div className="flex justify-between text-muted">
                      <span>
                        Tahmini Komisyon Kesintisi (%{commissionRatePct})
                      </span>
                      <span className="text-red-300 tabular-nums">
                        -{formatCurrencyFromKurus(liveOffer.commissionKurus)}
                      </span>
                    </div>
                    <div className="flex justify-between text-muted">
                      <span>Rulo Halı Kargo & Ambalaj Gideri</span>
                      <span className="text-red-300 tabular-nums">
                        -
                        {formatCurrencyFromKurus(
                          tlToKurus(Number(shippingFeeTl) || 0)
                        )}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between border-t border-white/10 pt-2.5">
                      <span className="font-medium text-white">
                        Tahmini Net Mağaza Hakedişi
                      </span>
                      <span className="font-semibold text-emerald-300 tabular-nums">
                        {formatCurrencyFromKurus(liveOffer.netPayoutKurus)}
                      </span>
                    </div>

                    {selectedProduct.costKurus !== undefined && (
                      <div className="flex items-baseline justify-between border-t border-white/10 pt-2 text-[11px]">
                        <span className="text-muted">
                          Alış Maliyeti Sonrası Tahmini Net Kâr
                        </span>
                        <span
                          className={`font-semibold tabular-nums ${
                            liveOffer.netPayoutKurus -
                              selectedProduct.costKurus >=
                            0
                              ? "text-emerald-300"
                              : "text-red-300"
                          }`}
                        >
                          {formatCurrencyFromKurus(
                            liveOffer.netPayoutKurus - selectedProduct.costKurus
                          )}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between border border-white/10 bg-[#1b2028] px-3.5 py-2.5">
                    <div>
                      <p className="text-[11px] text-muted">
                        Dükkandaki Gerçek Stok:{" "}
                        <strong className="text-white">
                          {selectedProduct.stockQty} adet
                        </strong>
                      </p>
                      <p className="text-[11px] text-muted">
                        Dükkan Koruma Tamponu: {stockSafetyBuffer} adet
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] tracking-wider text-fog uppercase">
                        Pazaryeri Stoku
                      </span>
                      <span
                        className={`font-mono text-sm font-bold ${
                          liveOffer.sendableStock > 0
                            ? "text-emerald-300"
                            : "text-amber-300"
                        }`}
                      >
                        {liveOffer.sendableStock} adet
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </form>
      )}
    </section>
  );
}

export function MarketplaceHub({
  marketplaces,
  products,
  isOwner,
}: {
  marketplaces: SanitizedMarketplaceConnection[];
  products: MarketplacePreviewProduct[];
  isOwner: boolean;
}) {
  const [editingPlatform, setEditingPlatform] =
    useState<MarketplacePlatformId | null>(null);
  const [matrixQuery, setMatrixQuery] = useState("");
  const [showMatrix, setShowMatrix] = useState(false);

  const selectedMp = useMemo(
    () => marketplaces.find((m) => m.platform === editingPlatform) ?? null,
    [marketplaces, editingPlatform]
  );

  const connectedCount = marketplaces.filter((m) => m.isConnected).length;
  const activeCount = marketplaces.filter(
    (m) => m.isConnected && m.isActive
  ).length;

  const matrixProducts = useMemo(() => {
    const q = matrixQuery.trim().toLocaleLowerCase("tr-TR");
    const list = q
      ? products.filter((p) =>
          [p.name, p.sku, p.categoryName, p.color].some((val) =>
            val.toLocaleLowerCase("tr-TR").includes(q)
          )
        )
      : products;
    return list.slice(0, 20);
  }, [products, matrixQuery]);

  const primaryChannels = marketplaces.slice(0, 3); // Trendyol, Hepsiburada, N11

  return (
    <div className="space-y-5">
      {/* Üst Başlık ve Hızlı Özet */}
      <div className="flex flex-col justify-between gap-3 border border-white/10 bg-[#171c23] p-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-serif text-xl text-white">
              Pazaryeri Hesap Bağlantıları & Entegrasyon Merkezi
            </h2>
            <span className="border border-brand-500/40 bg-brand-700/20 px-2.5 py-0.5 text-[11px] font-medium text-brand-100">
              {connectedCount} / {marketplaces.length} Hesap Bağlı
              {activeCount > 0 ? ` · ${activeCount} Aktif` : ""}
            </span>
          </div>
          <p className="mt-1 text-xs text-fog">
            Trendyol, Hepsiburada, N11, Amazon Türkiye ve ÇiçekSepeti mağaza
            hesaplarınızı bağlayın; komisyon, rulo halı kargo farkı ve dükkan
            stok koruma kurallarını her pazaryeri için ayrı ayrı özelleştirin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowMatrix((prev) => !prev)}
          className="inline-flex shrink-0 items-center gap-2 border border-white/20 bg-white/[0.05] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-white/10"
        >
          <Calculator aria-hidden className="size-3.5 text-brand-500" />
          {showMatrix
            ? "Fiyat & Stok Matrisini Gizle"
            : "Çok Kanallı Fiyat & Stok Matrisi"}
        </button>
      </div>

      {/* Pazaryeri Kartları (Trendyol, Hepsiburada, N11, Amazon TR, ÇiçekSepeti) */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {marketplaces.map((mp) => {
          const isEditing = editingPlatform === mp.platform;

          return (
            <div
              key={mp.platform}
              className={`flex flex-col justify-between border bg-[#1b2028] border-t-4 p-4 transition-colors ${
                isEditing
                  ? "border-white/40 ring-1 ring-white/25"
                  : "border-white/10 hover:border-white/25"
              }`}
              style={{ borderTopColor: mp.accentHex }}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex size-9 shrink-0 items-center justify-center font-mono text-xs font-bold text-white"
                      style={{ backgroundColor: mp.accentHex }}
                    >
                      {PLATFORM_BADGE[mp.platform]}
                    </span>
                    <div>
                      <h3 className="font-serif text-base font-medium text-white">
                        {mp.displayName}
                      </h3>
                      <p className="text-[11px] text-muted">{mp.subtitle}</p>
                    </div>
                  </div>
                </div>

                {/* Bağlantı Rozeti */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-y border-white/10 py-2 text-[11px]">
                  {mp.isConnected ? (
                    mp.isActive ? (
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-300">
                        <CheckCircle2 aria-hidden className="size-3.5" />
                        Bağlı · Aktif
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-medium text-amber-300">
                        <PauseCircle aria-hidden className="size-3.5" />
                        Duraklatıldı
                      </span>
                    )
                  ) : (
                    <span className="text-muted">Hesap Bağlı Değil</span>
                  )}

                  <span className="font-mono text-[11px] text-fog tabular-nums">
                    %{mp.commissionRatePct} kom.
                  </span>
                </div>

                {/* Mağaza Özelleştirme Özeti */}
                <dl className="mt-3 space-y-1.5 text-[11px]">
                  {mp.isConnected && (
                    <>
                      <div className="flex justify-between gap-2">
                        <dt className="text-muted">Mağaza:</dt>
                        <dd className="truncate font-medium text-white">
                          {mp.storeTitle}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-muted">Satıcı ID:</dt>
                        <dd className="font-mono text-fog">{mp.sellerId}</dd>
                      </div>
                    </>
                  )}
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted">Fiyat Kuralı:</dt>
                    <dd className="text-white tabular-nums">
                      {mp.priceMarkupPct >= 0 ? "+" : ""}
                      {mp.priceMarkupPct}% +{" "}
                      {formatCurrencyFromKurus(mp.shippingFeeKurus)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted">Dükkan Tamponu:</dt>
                    <dd className="text-fog tabular-nums">
                      En az {mp.stockSafetyBuffer} adet
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted">Hazır Halı:</dt>
                    <dd className="font-medium text-white tabular-nums">
                      {mp.isConnected
                        ? `${mp.syncedProductCount} model`
                        : "Bağlantı bekliyor"}
                    </dd>
                  </div>
                  {mp.lastPreparedAt && mp.isConnected && (
                    <div className="flex justify-between gap-2">
                      <dt className="text-muted">Son Güncelleme:</dt>
                      <dd className="text-fog">
                        {formatDateTR(mp.lastPreparedAt)}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* Aksiyon Butonları */}
              <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
                <button
                  type="button"
                  onClick={() =>
                    setEditingPlatform(isEditing ? null : mp.platform)
                  }
                  className="flex w-full items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: mp.isConnected ? "#262d37" : mp.accentHex,
                  }}
                >
                  {mp.isConnected ? (
                    <>
                      <Settings2 aria-hidden className="size-3.5" />
                      {isEditing ? "Paneli Kapat" : "Kuralları Özelleştir"}
                    </>
                  ) : (
                    <>
                      <Link2 aria-hidden className="size-3.5" />
                      Hesap Bağla
                    </>
                  )}
                </button>

                {mp.isConnected && (
                  <div className="flex items-center gap-1.5">
                    <a
                      href={`/api/admin/pazaryeri-aktar?platform=${mp.platform}`}
                      title={`${mp.displayName} CSV ürün ve stok aktarım dosyası indir`}
                      className="inline-flex flex-1 items-center justify-center gap-1 border border-white/15 bg-white/[0.03] px-2 py-1.5 text-[11px] text-fog hover:bg-white/10 hover:text-white"
                    >
                      <Download aria-hidden className="size-3" />
                      CSV İndir
                    </a>

                    {isOwner && (
                      <>
                        <form action={toggleMarketplaceActiveAction}>
                          <input
                            type="hidden"
                            name="platform"
                            value={mp.platform}
                          />
                          <button
                            type="submit"
                            title={
                              mp.isActive
                                ? "Aktarımı duraklat"
                                : "Aktarımı devam ettir"
                            }
                            className="inline-flex items-center justify-center border border-white/15 bg-white/[0.03] p-1.5 text-fog hover:bg-white/10 hover:text-white"
                          >
                            {mp.isActive ? (
                              <PauseCircle aria-hidden className="size-3.5" />
                            ) : (
                              <PlayCircle aria-hidden className="size-3.5" />
                            )}
                          </button>
                        </form>

                        <form action={disconnectMarketplaceAction}>
                          <input
                            type="hidden"
                            name="platform"
                            value={mp.platform}
                          />
                          <button
                            type="submit"
                            title="Hesap bağlantısını kaldır"
                            className="inline-flex items-center justify-center border border-red-400/25 bg-red-950/20 p-1.5 text-red-300 hover:bg-red-950/50"
                          >
                            <Unplug aria-hidden className="size-3.5" />
                          </button>
                        </form>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Seçili Pazaryeri Özelleştirme Stüdyosu */}
      {selectedMp && (
        <MarketplaceConfigStudio
          key={selectedMp.platform}
          mp={selectedMp}
          products={products}
          isOwner={isOwner}
          onClose={() => setEditingPlatform(null)}
        />
      )}

      {/* Çok Kanallı Fiyat & Stok Karşılaştırma Matrisi */}
      {showMatrix && (
        <section className="space-y-4 border border-white/15 bg-[#171c23] p-5">
          <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-3.5 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-serif text-lg text-white">
                Çok Kanallı Halı Fiyat & Stok Karşılaştırma Matrisi
              </h3>
              <p className="text-xs text-fog">
                Web vitrin fiyatınızın ve dükkan stokunuzun Trendyol,
                Hepsiburada ve N11 kurallarına göre hesaplanmış canlı karşılığı.
              </p>
            </div>
            <input
              type="search"
              value={matrixQuery}
              onChange={(e) => setMatrixQuery(e.target.value)}
              placeholder="Matriste SKU veya halı ara..."
              className="w-full border border-white/20 bg-[#13171e] px-3 py-1.5 text-xs text-white placeholder:text-muted focus:border-brand-500 focus:outline-none sm:w-60"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead className="border-b border-white/10 bg-[#13171e] text-[11px] text-muted uppercase">
                <tr>
                  <th className="px-3 py-2.5">Halı & Ölçü</th>
                  <th className="px-3 py-2.5 text-center">Dükkan Stoku</th>
                  <th className="px-3 py-2.5 text-right">Web Vitrin</th>
                  {primaryChannels.map((ch) => (
                    <th
                      key={ch.platform}
                      className="px-3 py-2.5 text-right"
                      style={{ color: ch.accentHex }}
                    >
                      {ch.displayName} (+%{ch.priceMarkupPct})
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {matrixProducts.map((p) => {
                  const basePrice = p.salePriceKurus ?? p.priceKurus;
                  return (
                    <tr key={p.id} className="hover:bg-white/[0.02]">
                      <td className="px-3 py-2.5">
                        <p className="font-medium text-white">{p.name}</p>
                        <p className="text-[11px] text-muted">
                          {p.sku} · {p.widthCm}×{p.lengthCm} cm
                        </p>
                      </td>
                      <td className="px-3 py-2.5 text-center font-medium text-white tabular-nums">
                        {p.stockQty} adet
                      </td>
                      <td className="px-3 py-2.5 text-right font-medium text-white tabular-nums">
                        {formatCurrencyFromKurus(basePrice)}
                      </td>
                      {primaryChannels.map((ch) => {
                        const offer = computePreview(p, ch);
                        return (
                          <td
                            key={ch.platform}
                            className="px-3 py-2.5 text-right tabular-nums"
                          >
                            <span className="block font-semibold text-white">
                              {formatCurrencyFromKurus(
                                offer.marketplacePriceKurus
                              )}
                            </span>
                            <span className="text-[11px] text-muted">
                              Stok: {offer.sendableStock} · Net:{" "}
                              {formatCurrencyFromKurus(offer.netPayoutKurus)}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
