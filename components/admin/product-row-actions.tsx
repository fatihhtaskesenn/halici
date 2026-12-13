"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Archive,
  ArchiveRestore,
  Check,
  Copy,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import {
  deleteProductAction,
  duplicateProductAction,
  quickUpdateProductRowAction,
  toggleArchiveProductAction,
} from "@/features/products/admin-actions";

export function ProductRowActions({
  productId,
  sku,
  priceKurus,
  stockQty,
  rackLocation,
  isArchived,
  isOwner,
}: {
  productId: string;
  sku: string;
  priceKurus: number;
  stockQty: number;
  rackLocation: string;
  isArchived: boolean;
  isOwner: boolean;
}) {
  const [quickOpen, setQuickOpen] = useState(false);

  return (
    <div className="space-y-2">
      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={() => setQuickOpen((v) => !v)}
          title="Hızlı fiyat, stok ve askı no düzenle"
          className="inline-flex items-center gap-1 border border-brand-500/35 bg-brand-700/15 px-2 py-1 text-[11px] text-brand-100 hover:bg-brand-700/30"
        >
          <SlidersHorizontal aria-hidden className="size-3" />
          Hızlı
        </button>

        <Link
          href={`/admin/urunler/${productId}`}
          className="border border-white/20 px-2.5 py-1 text-[11px] text-white hover:bg-white/10"
        >
          Tam Düzenle
        </Link>

        <form action={duplicateProductAction}>
          <input type="hidden" name="productId" value={productId} />
          <button
            type="submit"
            title={`${sku} modelini yeni ölçü/varyant için kopyala`}
            className="border border-white/15 p-1 text-fog hover:bg-white/10 hover:text-white"
          >
            <Copy aria-hidden className="size-3.5" />
          </button>
        </form>

        <form action={toggleArchiveProductAction}>
          <input type="hidden" name="productId" value={productId} />
          <button
            type="submit"
            title={isArchived ? "Arşivden çıkar" : "Arşivle"}
            className="border border-white/15 p-1 text-muted hover:text-white"
          >
            {isArchived ? (
              <ArchiveRestore aria-hidden className="size-3.5" />
            ) : (
              <Archive aria-hidden className="size-3.5" />
            )}
          </button>
        </form>

        {isOwner && (
          <form action={deleteProductAction}>
            <input type="hidden" name="productId" value={productId} />
            <button
              type="submit"
              title="Halıyı sil (geçmiş satışta yer alıyorsa güvenli biçimde arşivlenir)"
              className="border border-red-400/25 bg-red-950/20 p-1 text-red-300 hover:bg-red-950/50"
            >
              <Trash2 aria-hidden className="size-3.5" />
            </button>
          </form>
        )}
      </div>

      {quickOpen && (
        <form
          action={async (fd) => {
            await quickUpdateProductRowAction(fd);
            setQuickOpen(false);
          }}
          className="flex flex-wrap items-center justify-end gap-1.5 border border-brand-500/30 bg-[#13171e] p-2 text-left"
        >
          <input type="hidden" name="productId" value={productId} />
          <label className="text-[10px] text-muted">
            Fiyat (₺)
            <input
              name="priceTl"
              type="number"
              step="10"
              min={1}
              defaultValue={Math.round(priceKurus / 100)}
              className="mt-0.5 block w-24 border border-white/20 bg-[#1b2028] px-2 py-1 text-[11px] text-white"
            />
          </label>
          <label className="text-[10px] text-muted">
            Stok
            <input
              name="stockQty"
              type="number"
              min={0}
              defaultValue={stockQty}
              className="mt-0.5 block w-16 border border-white/20 bg-[#1b2028] px-2 py-1 text-[11px] text-white"
            />
          </label>
          <label className="text-[10px] text-muted">
            Askı / Konum
            <input
              name="rackLocation"
              defaultValue={rackLocation}
              placeholder="Askı A-01"
              className="mt-0.5 block w-28 border border-white/20 bg-[#1b2028] px-2 py-1 text-[11px] text-white"
            />
          </label>
          <div className="flex items-end gap-1 pt-3.5">
            <button
              type="submit"
              className="inline-flex items-center gap-1 bg-emerald-700 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-emerald-600"
            >
              <Check aria-hidden className="size-3" />
              Kaydet
            </button>
            <button
              type="button"
              onClick={() => setQuickOpen(false)}
              className="border border-white/15 p-1 text-muted hover:text-white"
            >
              <X aria-hidden className="size-3" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
