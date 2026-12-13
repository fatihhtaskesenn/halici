"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { CheckCircle2, Plus, ShoppingBag, Trash2 } from "lucide-react";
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
  maxStock: number;
  quantity: number;
  unitPriceTl: number;
}

const inputCls =
  "w-full border border-white/20 bg-[#14181f] px-3 py-2 text-base text-white placeholder:text-muted focus:border-brand-500 focus:outline-none sm:text-xs";

export function PosSaleBuilder({ products }: { products: AdminProduct[] }) {
  const inStockProducts = products.filter((p) => p.stockQty > 0);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(inStockProducts[0]?.id ?? "");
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

  const matchingProducts = inStockProducts.filter((p) => {
    if (!search.trim()) return true;
    const q = search.trim().toLocaleLowerCase("tr-TR");
    return [p.sku, p.barcode, p.name, `${p.widthCm}x${p.lengthCm}`].some((f) =>
      f.toLocaleLowerCase("tr-TR").includes(q)
    );
  });

  const activeSelectId = matchingProducts.some((p) => p.id === selectedId)
    ? selectedId
    : (matchingProducts[0]?.id ?? "");

  const addSelectedToCart = () => {
    const prod = inStockProducts.find((p) => p.id === activeSelectId);
    if (!prod) return;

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
          maxStock: prod.stockQty,
          quantity: 1,
          unitPriceTl: effectiveKurus / 100,
        },
      ];
    });
  };

  const subtotalKurus = cart.reduce(
    (sum, line) => sum + tlToKurus(line.unitPriceTl) * line.quantity,
    0
  );
  const discountKurus = tlToKurus(Number(discountTl) || 0);
  const netTotalKurus = Math.max(0, subtotalKurus - discountKurus);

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
    <section className="border border-white/10 bg-[#1b2028] p-5">
      <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
        <h2 className="flex items-center gap-2 font-serif text-xl text-white">
          <ShoppingBag aria-hidden className="size-5 text-brand-500" />
          Yeni Mağaza İçi Satış (Kasa / POS)
        </h2>
        <span className="text-xs text-muted">
          Stokta olan {inStockProducts.length} halı modeli
        </span>
      </div>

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

      {/* Ürün Seçme Barı */}
      <div className="mt-4 grid gap-3 sm:grid-cols-12">
        <div className="sm:col-span-4">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="SKU, barkod veya halı adı filtrele..."
            className={inputCls}
          />
        </div>
        <div className="sm:col-span-6">
          <select
            value={activeSelectId}
            onChange={(e) => setSelectedId(e.target.value)}
            className={inputCls}
          >
            {matchingProducts.map((p) => (
              <option key={p.id} value={p.id} className="bg-[#14181f]">
                {p.sku} — {p.name} ({p.widthCm}×{p.lengthCm}) ·{" "}
                {formatCurrencyFromKurus(p.salePriceKurus ?? p.priceKurus)} · [
                {p.stockQty} adet]
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <button
            type="button"
            onClick={addSelectedToCart}
            disabled={!activeSelectId}
            className="inline-flex w-full items-center justify-center gap-1.5 bg-brand-600 px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-brand-700 disabled:opacity-40"
          >
            <Plus aria-hidden className="size-4" />
            Sepete Ekle
          </button>
        </div>
      </div>

      {/* Satış Sepeti ve Ödeme Formu */}
      <form onSubmit={handleCompleteSale} className="mt-5 space-y-5">
        {cart.length === 0 ? (
          <div className="border border-dashed border-white/15 p-8 text-center text-xs text-muted">
            Henüz satışa halı eklenmedi. Yukarıdan halı seçip &quot;Sepete
            Ekle&quot; butonuna tıklayın.
          </div>
        ) : (
          <div className="overflow-x-auto border border-white/10">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead className="border-b border-white/10 bg-[#14181f] text-[11px] text-muted uppercase">
                <tr>
                  <th className="px-3 py-2.5">Halı & Ölçü</th>
                  <th className="w-28 px-3 py-2.5">Adet</th>
                  <th className="w-36 px-3 py-2.5">Birim Fiyat (₺)</th>
                  <th className="px-3 py-2.5 text-right">Satır Toplamı</th>
                  <th className="w-12 px-3 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {cart.map((line) => (
                  <tr key={line.productId}>
                    <td className="px-3 py-2.5">
                      <p className="font-medium text-white">{line.name}</p>
                      <p className="text-[11px] text-muted">
                        {line.sku} · {line.sizeText} (Stok: {line.maxStock})
                      </p>
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        type="number"
                        min={1}
                        max={line.maxStock}
                        value={line.quantity}
                        onChange={(e) => {
                          const qty = Math.max(
                            1,
                            Math.min(line.maxStock, Number(e.target.value) || 1)
                          );
                          setCart((prev) =>
                            prev.map((c) =>
                              c.productId === line.productId
                                ? { ...c, quantity: qty }
                                : c
                            )
                          );
                        }}
                        className={inputCls}
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        type="number"
                        step="0.01"
                        min={0}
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
                        className={inputCls}
                      />
                    </td>
                    <td className="px-3 py-2.5 text-right font-medium text-white tabular-nums">
                      {formatCurrencyFromKurus(
                        tlToKurus(line.unitPriceTl) * line.quantity
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right">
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
                        <Trash2 aria-hidden className="size-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="grid gap-4 border-t border-white/10 pt-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label
              htmlFor="pos-pay"
              className="mb-1 block text-[11px] text-fog uppercase"
            >
              Ödeme Yöntemi
            </label>
            <select
              id="pos-pay"
              value={paymentMethod}
              onChange={(e) =>
                setPaymentMethod(
                  e.target.value as "cash" | "card" | "transfer" | "other"
                )
              }
              className={inputCls}
            >
              <option value="card" className="bg-[#14181f]">
                Kredi / Banka Kartı
              </option>
              <option value="cash" className="bg-[#14181f]">
                Nakit
              </option>
              <option value="transfer" className="bg-[#14181f]">
                Havale / EFT
              </option>
              <option value="other" className="bg-[#14181f]">
                Diğer
              </option>
            </select>
          </div>

          <div>
            <label
              htmlFor="pos-disc"
              className="mb-1 block text-[11px] text-fog uppercase"
            >
              İndirim Tutarı (₺)
            </label>
            <input
              id="pos-disc"
              type="number"
              step="0.01"
              min={0}
              value={discountTl}
              onChange={(e) => setDiscountTl(e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label
              htmlFor="pos-cname"
              className="mb-1 block text-[11px] text-fog uppercase"
            >
              Müşteri Adı (Opsiyonel)
            </label>
            <input
              id="pos-cname"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Ad Soyad"
              className={inputCls}
            />
          </div>

          <div>
            <label
              htmlFor="pos-cphone"
              className="mb-1 block text-[11px] text-fog uppercase"
            >
              Müşteri Telefon (Opsiyonel)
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
              className="mb-1 block text-[11px] text-fog uppercase"
            >
              Satış / Overlok Notu
            </label>
            <input
              id="pos-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ör: Adrese teslim"
              className={inputCls}
            />
          </div>
        </div>

        <div className="flex flex-col items-stretch justify-between gap-4 border-t border-white/10 pt-4 sm:flex-row sm:items-center">
          <div className="space-y-0.5 text-xs tabular-nums">
            <p className="text-fog">
              Ara Toplam: {formatCurrencyFromKurus(subtotalKurus)} · İndirim:{" "}
              {formatCurrencyFromKurus(discountKurus)}
            </p>
            <p className="font-serif text-2xl text-white">
              Tahsil Edilecek Toplam: {formatCurrencyFromKurus(netTotalKurus)}
            </p>
          </div>

          <button
            type="submit"
            disabled={isPending || cart.length === 0}
            className="bg-emerald-700 px-7 py-3.5 text-xs font-semibold tracking-[0.16em] text-white uppercase hover:bg-emerald-600 disabled:opacity-40"
          >
            {isPending ? "Satış İşleniyor..." : "Satışı Tamamla ve Stoktan Düş"}
          </button>
        </div>
      </form>
    </section>
  );
}
