"use client";

import { useActionState } from "react";
import { Boxes } from "lucide-react";
import {
  recordInventoryMovementAction,
  type InventoryActionResult,
} from "@/features/inventory/actions";
import type { AdminProduct } from "@/types/admin";

const initialState: InventoryActionResult = { ok: false, message: "" };

const inputCls =
  "w-full border border-white/20 bg-[#14181f] px-3 py-2 text-base text-white placeholder:text-muted focus:border-brand-500 focus:outline-none sm:text-xs";

export function InventoryMovementForm({
  products,
  isOwner,
}: {
  products: AdminProduct[];
  isOwner: boolean;
}) {
  const [state, formAction, isPending] = useActionState(
    recordInventoryMovementAction,
    initialState
  );

  return (
    <form
      action={formAction}
      className="space-y-4 border border-white/10 bg-[#1b2028] p-5"
    >
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <h2 className="flex items-center gap-2 font-serif text-lg text-white">
          <Boxes aria-hidden className="size-4 text-brand-500" />
          Hızlı Stok Girişi / Sayım Düzeltmesi
        </h2>
        <span className="text-[11px] text-muted">
          Her hareket silinmez kayıt olarak işlenir
        </span>
      </div>

      {state.message && (
        <div
          role="status"
          className={`border p-3 text-xs ${
            state.ok
              ? "border-emerald-400/40 bg-emerald-950/40 text-emerald-200"
              : "border-red-400/40 bg-red-950/40 text-red-200"
          }`}
        >
          {state.message}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="sm:col-span-2">
          <label
            htmlFor="mov-product"
            className="mb-1 block text-[11px] text-fog uppercase"
          >
            Halı Seçin *
          </label>
          <select
            id="mov-product"
            name="productId"
            required
            className={inputCls}
          >
            {products.map((p) => (
              <option key={p.id} value={p.id} className="bg-[#14181f]">
                {p.sku} — {p.name} (Mevcut: {p.stockQty})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="mov-type"
            className="mb-1 block text-[11px] text-fog uppercase"
          >
            İşlem Türü *
          </label>
          <select
            id="mov-type"
            name="movementType"
            defaultValue="purchase"
            className={inputCls}
          >
            <option value="purchase" className="bg-[#14181f]">
              Alış / Mal Girişi (+)
            </option>
            <option value="adjustment" className="bg-[#14181f]">
              Sayım Farkı (+ / -)
            </option>
            <option value="return" className="bg-[#14181f]">
              İade Girişi (+)
            </option>
            <option value="damage" className="bg-[#14181f]">
              Fire / Hasar Çıkışı (-)
            </option>
          </select>
        </div>

        <div>
          <label
            htmlFor="mov-qty"
            className="mb-1 block text-[11px] text-fog uppercase"
          >
            Miktar (Adet) *
          </label>
          <input
            id="mov-qty"
            name="quantity"
            type="number"
            required
            defaultValue={1}
            className={inputCls}
          />
        </div>

        {isOwner ? (
          <div>
            <label
              htmlFor="mov-cost"
              className="mb-1 block text-[11px] text-fog uppercase"
            >
              Yeni Birim Maliyet (₺)
            </label>
            <input
              id="mov-cost"
              name="unitCostTl"
              type="number"
              step="0.01"
              min={0}
              placeholder="Opsiyonel"
              className={inputCls}
            />
          </div>
        ) : (
          <input type="hidden" name="unitCostTl" value="" />
        )}

        <div>
          <label
            htmlFor="mov-note"
            className="mb-1 block text-[11px] text-fog uppercase"
          >
            Açıklama / İrsaliye *
          </label>
          <input
            id="mov-note"
            name="note"
            required
            placeholder="Ör: Toptancı sevkiyatı"
            className={inputCls}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="bg-brand-600 px-5 py-2.5 text-xs font-semibold tracking-wider text-white uppercase hover:bg-brand-700 disabled:opacity-50"
      >
        {isPending ? "İşleniyor..." : "Stok Hareketini Kaydet"}
      </button>
    </form>
  );
}
