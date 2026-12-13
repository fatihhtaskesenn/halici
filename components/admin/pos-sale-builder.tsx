"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Landmark,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import {
  completeStoreSaleAction,
  type SaleActionResult,
} from "@/features/sales/actions";
import { formatCurrencyFromKurus, tlToKurus } from "@/lib/format";
import type { AdminProduct } from "@/types/admin";

interface CartLine {
  productId: string;
  sku: string;
  name: string;
  sizeText: string;
  image?: string;
  maxStock: number;
  quantity: number;
  unitPriceTl: number;
}

const CATEGORY_LABELS: Record<string, string> = {
  "salon-halilari": "Salon",
  yolluk: "Yolluk",
  "cocuk-odasi": "Çocuk",
  kilim: "Kilim",
};

const PAYMENT_OPTIONS: {
  id: "card" | "cash" | "transfer" | "other";
  label: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}[] = [
  { id: "card", label: "Kart", icon: CreditCard },
  { id: "cash", label: "Nakit", icon: Banknote },
  { id: "transfer", label: "Havale / EFT", icon: Landmark },
];

const inputCls =
  "w-full border border-white/15 bg-[#12161d] px-3 py-2 text-base text-white placeholder:text-muted focus:border-brand-500 focus:outline-none sm:text-xs";

export function PosSaleBuilder({ products }: { products: AdminProduct[] }) {
  const inStockProducts = useMemo(
    () => products.filter((p) => !p.isArchived && p.stockQty > 0),
    [products]
  );

  const availableCategories = useMemo(
    () => Array.from(new Set(inStockProducts.map((p) => p.categorySlug))),
    [inStockProducts]
  );

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [discountTl, setDiscountTl] = useState("0");
  const [paymentMethod, setPaymentMethod] = useState<
    "cash" | "card" | "transfer" | "other"
  >("card");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [note, setNote] = useState("");
  const [result, setResult] = useState<SaleActionResult | null>(null);
  const [isPending, startTransition] = useTransition();

  const matchingProducts = useMemo(() => {
    const q = search.trim().toLocaleLowerCase("tr-TR");
    return inStockProducts.filter((p) => {
      if (categoryFilter !== "all" && p.categorySlug !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return [
        p.sku,
        p.barcode,
        p.name,
        p.color,
        p.rackLocation,
        `${p.widthCm}x${p.lengthCm}`,
        `${p.widthCm}×${p.lengthCm}`,
      ].some((f) => f.toLocaleLowerCase("tr-TR").includes(q));
    });
  }, [inStockProducts, categoryFilter, search]);

  const cartQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of cart) {
      map.set(item.productId, item.quantity);
    }
    return map;
  }, [cart]);

  const addProductToCart = (prod: AdminProduct) => {
    setCart((prev) => {
      const existing = prev.find((line) => line.productId === prod.id);
      if (existing) {
        if (existing.quantity >= prod.stockQty) return prev;
        return prev.map((line) =>
          line.productId === prod.id
            ? { ...line, quantity: line.quantity + 1 }
            : line
        );
      }
      const effectiveKurus = prod.salePriceKurus ?? prod.priceKurus;
      return [
        ...prev,
        {
          productId: prod.id,
          sku: prod.sku,
          name: prod.name,
          sizeText: `${prod.widthCm} × ${prod.lengthCm} cm`,
          image: prod.images[0],
          maxStock: prod.stockQty,
          quantity: 1,
          unitPriceTl: effectiveKurus / 100,
        },
      ];
    });
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((line) => {
          if (line.productId !== productId) return line;
          const next = line.quantity + delta;
          if (next <= 0) return null;
          return { ...line, quantity: Math.min(line.maxStock, next) };
        })
        .filter((item): item is CartLine => item !== null)
    );
  };

  const subtotalKurus = cart.reduce(
    (sum, line) => sum + tlToKurus(line.unitPriceTl) * line.quantity,
    0
  );
  const discountKurus = tlToKurus(Number(discountTl) || 0);
  const netTotalKurus = Math.max(0, subtotalKurus - discountKurus);
  const totalCartItems = cart.reduce((sum, l) => sum + l.quantity, 0);

  const handleCompleteSale = (e: React.FormEvent) => {
    e.preventDefault();
    setResult(null);

    startTransition(async () => {
      const res = await completeStoreSaleAction({
        items: cart.map((c) => ({
          productId: c.productId,
          quantity: c.quantity,
          unitPriceTl: c.unitPriceTl,
        })),
        discountTl: Number(discountTl) || 0,
        paymentMethod,
        customerName,
        customerPhone,
        note,
      });

      setResult(res);
      if (res.ok) {
        setCart([]);
        setDiscountTl("0");
        setCustomerName("");
        setCustomerPhone("");
        setNote("");
      }
    });
  };

  return (
    <section className="border border-white/10 bg-[#1b2028] p-4 sm:p-6">
      {/* Üst Başlık */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center border border-brand-500/35 bg-brand-700/20 text-brand-500">
            <ShoppingBag aria-hidden className="size-4" />
          </span>
          <div>
            <h2 className="font-serif text-lg text-white sm:text-xl">
              Yeni Mağaza İçi Satış (Kasa / POS)
            </h2>
            <p className="text-[11px] text-muted">
              Halıya tıklayarak doğrudan sepete ekleyin · Stokta{" "}
              {inStockProducts.length} model hazır
            </p>
          </div>
        </div>
      </div>

      {/* Satış Sonuç Mesajı */}
      {result && (
        <div
          role="status"
          className={`mt-4 flex flex-wrap items-center justify-between gap-3 border p-3.5 text-xs ${
            result.ok
              ? "border-emerald-400/40 bg-emerald-950/40 text-emerald-200"
              : "border-red-400/40 bg-red-950/40 text-red-200"
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {result.ok && <CheckCircle2 aria-hidden className="size-4" />}
            {result.message}
          </span>
          {result.ok && result.saleId && (
            <Link
              href={`/admin/satislar/${result.saleId}`}
              className="border border-emerald-300/40 bg-emerald-900/50 px-3 py-1 font-medium text-white hover:bg-emerald-800"
            >
              Satış Fişini Yazdır / Gör →
            </Link>
          )}
        </div>
      )}

      {/* Ana 2 Sütunlu POS Düzeni */}
      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        {/* SOL 7 SÜTUN: Görselli Hızlı Halı Seçici */}
        <div className="space-y-3.5 lg:col-span-7">
          {/* Arama + Kategori Filtreleri */}
          <div className="space-y-2.5">
            <div className="relative">
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="SKU, barkod, halı adı, renk, askı veya ölçü ara (ör. 200x300)..."
                className="w-full border border-white/15 bg-[#12161d] py-2.5 pr-9 pl-9 text-base text-white placeholder:text-muted focus:border-brand-500 focus:outline-none sm:text-xs"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Aramayı temizle"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1 text-muted hover:text-white"
                >
                  <X aria-hidden className="size-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCategoryFilter("all")}
                className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
                  categoryFilter === "all"
                    ? "border-brand-500 bg-brand-600/30 text-white"
                    : "border-white/15 bg-[#14181f] text-fog hover:border-white/35 hover:text-white"
                }`}
              >
                Tümü ({inStockProducts.length})
              </button>
              {availableCategories.map((slug) => (
                <button
                  key={slug}
                  type="button"
                  onClick={() => setCategoryFilter(slug)}
                  className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
                    categoryFilter === slug
                      ? "border-brand-500 bg-brand-600/30 text-white"
                      : "border-white/15 bg-[#14181f] text-fog hover:border-white/35 hover:text-white"
                  }`}
                >
                  {CATEGORY_LABELS[slug] ?? slug}
                </button>
              ))}
            </div>
          </div>

          {/* Halı Seçim Kartları */}
          <div className="grid max-h-[430px] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
            {matchingProducts.map((p) => {
              const inCartQty = cartQtyMap.get(p.id) ?? 0;
              const isMaxed = inCartQty >= p.stockQty;
              const effectivePrice = p.salePriceKurus ?? p.priceKurus;
              const img = p.images[0];

              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => addProductToCart(p)}
                  disabled={isMaxed}
                  className={`group flex items-center gap-3 border p-2.5 text-left transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                    inCartQty > 0
                      ? "border-brand-500/60 bg-brand-700/15"
                      : "border-white/10 bg-[#14181f] hover:border-brand-500/45 hover:bg-[#181d25]"
                  }`}
                >
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={img}
                      alt={p.name}
                      loading="lazy"
                      decoding="async"
                      className="h-16 w-12 shrink-0 border border-white/10 object-cover"
                    />
                  ) : (
                    <span className="flex h-16 w-12 shrink-0 items-center justify-center border border-white/10 bg-white/5 text-[9px] text-muted">
                      Halı
                    </span>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-mono text-[10px] text-brand-500">
                        {p.sku}
                      </span>
                      <span className="text-[10px] text-muted">
                        Stok: {p.stockQty}
                      </span>
                    </div>

                    <p className="mt-0.5 truncate text-xs font-medium text-white group-hover:text-brand-100">
                      {p.name}
                    </p>

                    <p className="truncate text-[10px] text-muted">
                      {p.widthCm}×{p.lengthCm} cm
                      {p.rackLocation ? ` · ${p.rackLocation}` : ""}
                    </p>

                    <div className="mt-1.5 flex items-center justify-between">
                      <span className="text-xs font-semibold text-white tabular-nums">
                        {formatCurrencyFromKurus(effectivePrice)}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium ${
                          inCartQty > 0
                            ? "bg-brand-600 text-white"
                            : "border border-white/15 bg-white/[0.04] text-fog group-hover:border-brand-500/50 group-hover:text-white"
                        }`}
                      >
                        <Plus aria-hidden className="size-3" />
                        {inCartQty > 0 ? `Sepette (${inCartQty})` : "Ekle"}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}

            {matchingProducts.length === 0 && (
              <div className="col-span-full border border-dashed border-white/15 p-8 text-center text-xs text-muted">
                Aramanıza uygun stoklu halı bulunamadı.
              </div>
            )}
          </div>
        </div>

        {/* SAĞ 5 SÜTUN: Aktif Satış Sepeti & Ödeme Paneli */}
        <form
          onSubmit={handleCompleteSale}
          className="flex flex-col justify-between space-y-4 border border-white/12 bg-[#14181f] p-4 lg:col-span-5"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <span className="font-serif text-base text-white">
                Satış Sepeti
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-fog">
                  {totalCartItems} adet halı
                </span>
                {cart.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCart([])}
                    className="text-[11px] text-red-300 hover:underline"
                  >
                    Temizle
                  </button>
                )}
              </div>
            </div>

            {cart.length === 0 ? (
              <div className="border border-dashed border-white/15 px-4 py-10 text-center text-xs text-muted">
                Sol taraftan satılacak halıya tıklayın; anında sepete eklensin.
              </div>
            ) : (
              <div className="max-h-64 space-y-2.5 overflow-y-auto pr-1">
                {cart.map((line) => (
                  <div
                    key={line.productId}
                    className="space-y-2 border border-white/10 bg-[#1b2028] p-2.5 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        {line.image && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={line.image}
                            alt={line.name}
                            className="h-10 w-8 shrink-0 border border-white/10 object-cover"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-medium text-white">
                            {line.name}
                          </p>
                          <p className="text-[10px] text-muted">
                            {line.sku} · {line.sizeText}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label="Sepetten çıkar"
                        onClick={() =>
                          setCart((prev) =>
                            prev.filter((c) => c.productId !== line.productId)
                          )
                        }
                        className="p-1 text-red-300 hover:text-red-200"
                      >
                        <Trash2 aria-hidden className="size-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2">
                      <div className="inline-flex items-center border border-white/15 bg-[#12161d]">
                        <button
                          type="button"
                          aria-label="Adet azalt"
                          onClick={() => updateCartQty(line.productId, -1)}
                          className="p-1.5 text-fog hover:bg-white/10 hover:text-white"
                        >
                          <Minus aria-hidden className="size-3" />
                        </button>
                        <span className="min-w-[28px] text-center font-mono text-xs font-medium text-white tabular-nums">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Adet artır"
                          disabled={line.quantity >= line.maxStock}
                          onClick={() => updateCartQty(line.productId, 1)}
                          className="p-1.5 text-fog hover:bg-white/10 hover:text-white disabled:opacity-30"
                        >
                          <Plus aria-hidden className="size-3" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-muted">Birim ₺:</span>
                        <input
                          type="number"
                          step="1"
                          min={0}
                          aria-label="Birim fiyat TL"
                          value={line.unitPriceTl}
                          onChange={(e) => {
                            const val = Math.max(0, Number(e.target.value) || 0);
                            setCart((prev) =>
                              prev.map((c) =>
                                c.productId === line.productId
                                  ? { ...c, unitPriceTl: val }
                                  : c
                              )
                            );
                          }}
                          className="w-24 border border-white/15 bg-[#12161d] px-2 py-1 text-right text-xs text-white tabular-nums focus:border-brand-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Ödeme Yöntemi Hapları */}
            <div>
              <span className="mb-1.5 block text-[10px] font-medium tracking-wider text-fog uppercase">
                Ödeme Yöntemi
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {PAYMENT_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`inline-flex items-center justify-center gap-1.5 border px-2 py-2 text-[11px] font-medium transition-colors ${
                        active
                          ? "border-brand-500 bg-brand-700/30 text-white"
                          : "border-white/15 bg-[#1b2028] text-fog hover:text-white"
                      }`}
                    >
                      <Icon aria-hidden className="size-3.5" />
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* İndirim ve Müşteri Bilgisi */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="pos-disc"
                  className="mb-1 block text-[10px] text-fog uppercase"
                >
                  İndirim (₺)
                </label>
                <input
                  id="pos-disc"
                  type="number"
                  step="1"
                  min={0}
                  value={discountTl}
                  onChange={(e) => setDiscountTl(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label
                  htmlFor="pos-cname"
                  className="mb-1 block text-[10px] text-fog uppercase"
                >
                  Müşteri Adı
                </label>
                <input
                  id="pos-cname"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Opsiyonel"
                  className={inputCls}
                />
              </div>
              <div>
                <label
                  htmlFor="pos-cphone"
                  className="mb-1 block text-[10px] text-fog uppercase"
                >
                  Telefon
                </label>
                <input
                  id="pos-cphone"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="05xx..."
                  className={inputCls}
                />
              </div>
              <div>
                <label
                  htmlFor="pos-note"
                  className="mb-1 block text-[10px] text-fog uppercase"
                >
                  Satış / Overlok Notu
                </label>
                <input
                  id="pos-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Teslimat notu..."
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          {/* Toplam & Satış Onay */}
          <div className="space-y-3 border-t border-white/10 pt-3">
            <div className="flex items-baseline justify-between text-xs tabular-nums">
              <span className="text-fog">
                Ara Toplam: {formatCurrencyFromKurus(subtotalKurus)}
              </span>
              {discountKurus > 0 && (
                <span className="text-amber-300">
                  İndirim: −{formatCurrencyFromKurus(discountKurus)}
                </span>
              )}
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-medium text-fog">
                Tahsil Edilecek
              </span>
              <span className="font-serif text-2xl text-white tabular-nums">
                {formatCurrencyFromKurus(netTotalKurus)}
              </span>
            </div>

            <button
              type="submit"
              disabled={isPending || cart.length === 0}
              className="w-full bg-emerald-700 px-5 py-3 text-xs font-semibold tracking-[0.15em] text-white uppercase transition-colors hover:bg-emerald-600 disabled:opacity-40"
            >
              {isPending ? "Satış İşleniyor..." : "Satışı Tamamla ve Stoktan Düş"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
