"use client";

import { useActionState, useState } from "react";
import { Ban, Pencil, RotateCcw, X } from "lucide-react";
import {
  cancelOrReturnSaleAction,
  updateSaleMetaAction,
} from "@/features/sales/actions";
import type { PaymentMethod, SaleStatus } from "@/types/admin";

const inputCls =
  "w-full border border-white/20 bg-[#13171e] px-2.5 py-1.5 text-base text-white placeholder:text-muted focus:border-brand-500 focus:outline-none sm:text-xs";

export function SaleManagePanel({
  saleId,
  status,
  customerName,
  customerPhone,
  note,
  paymentMethod,
}: {
  saleId: string;
  status: SaleStatus;
  customerName: string;
  customerPhone: string;
  note: string;
  paymentMethod: PaymentMethod;
}) {
  const [mode, setMode] = useState<"none" | "edit" | "return" | "cancel">(
    "none"
  );
  const [state, action, pending] = useActionState(updateSaleMetaAction, {
    ok: false,
    message: "",
  });

  return (
    <div className="space-y-3 border border-white/10 bg-[#1b2028] p-4 text-xs print:hidden">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-auto font-serif text-base text-white">
          Fiş İşlemleri
        </span>
        <button
          type="button"
          onClick={() => setMode(mode === "edit" ? "none" : "edit")}
          className="inline-flex items-center gap-1 border border-white/20 px-3 py-1.5 text-[11px] text-white hover:bg-white/10"
        >
          <Pencil aria-hidden className="size-3" /> Müşteri / Ödeme Düzenle
        </button>
        {status === "completed" && (
          <>
            <button
              type="button"
              onClick={() => setMode(mode === "return" ? "none" : "return")}
              className="inline-flex items-center gap-1 border border-amber-400/35 px-3 py-1.5 text-[11px] text-amber-200 hover:bg-amber-950/40"
            >
              <RotateCcw aria-hidden className="size-3" /> İade Al
            </button>
            <button
              type="button"
              onClick={() => setMode(mode === "cancel" ? "none" : "cancel")}
              className="inline-flex items-center gap-1 border border-red-400/35 px-3 py-1.5 text-[11px] text-red-200 hover:bg-red-950/40"
            >
              <Ban aria-hidden className="size-3" /> Satışı İptal Et
            </button>
          </>
        )}
      </div>

      {state.message && (
        <p
          className={`text-[11px] ${state.ok ? "text-emerald-300" : "text-red-300"}`}
        >
          {state.message}
        </p>
      )}

      {mode === "edit" && (
        <form action={action} className="grid gap-2.5 sm:grid-cols-2">
          <input type="hidden" name="saleId" value={saleId} />
          <input
            name="customerName"
            defaultValue={customerName}
            placeholder="Müşteri adı"
            className={inputCls}
          />
          <input
            name="customerPhone"
            defaultValue={customerPhone}
            placeholder="Müşteri telefonu"
            className={inputCls}
          />
          <select
            name="paymentMethod"
            defaultValue={paymentMethod}
            className={inputCls}
          >
            <option value="cash">Nakit</option>
            <option value="card">Kredi / Banka Kartı</option>
            <option value="transfer">Havale / EFT</option>
            <option value="other">Diğer</option>
          </select>
          <input
            name="note"
            defaultValue={note}
            placeholder="Fiş notu (teslimat, overlok...)"
            className={inputCls}
          />
          <div className="flex items-center gap-2 sm:col-span-2">
            <button
              type="submit"
              disabled={pending}
              className="bg-brand-600 px-4 py-1.5 text-[11px] font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
            >
              {pending ? "Kaydediliyor..." : "Kaydet"}
            </button>
            <span className="text-[10px] text-muted">
              Tutar ve kalemler finansal bütünlük için değiştirilemez.
            </span>
          </div>
        </form>
      )}

      {(mode === "return" || mode === "cancel") && (
        <form
          action={cancelOrReturnSaleAction}
          className="flex flex-wrap items-center gap-2"
        >
          <input type="hidden" name="saleId" value={saleId} />
          <input
            type="hidden"
            name="nextStatus"
            value={mode === "return" ? "returned" : "cancelled"}
          />
          <input
            name="reason"
            placeholder={
              mode === "return"
                ? "İade nedeni (Ör: Ölçü uymadı)"
                : "İptal nedeni (Ör: Hatalı giriş)"
            }
            className={`${inputCls} sm:w-72`}
          />
          <button
            type="submit"
            className={`px-4 py-1.5 text-[11px] font-semibold text-white ${
              mode === "return"
                ? "bg-amber-700 hover:bg-amber-600"
                : "bg-red-700 hover:bg-red-600"
            }`}
          >
            {mode === "return" ? "İadeyi Onayla" : "İptali Onayla"}
          </button>
          <button
            type="button"
            onClick={() => setMode("none")}
            className="border border-white/15 p-1.5 text-muted hover:text-white"
          >
            <X aria-hidden className="size-3" />
          </button>
          <span className="w-full text-[10px] text-muted">
            Fişteki halılar stoğa otomatik geri eklenir.
          </span>
        </form>
      )}
    </div>
  );
}
