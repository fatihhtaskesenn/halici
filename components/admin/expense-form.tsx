"use client";

import { useActionState } from "react";
import { Plus } from "lucide-react";
import {
  createExpenseAction,
  type ExpenseActionResult,
} from "@/features/expenses/actions";

const initialState: ExpenseActionResult = { ok: false, message: "" };

const EXPENSE_CATEGORIES = [
  "Kira & Aidat",
  "Nakliye & Lojistik",
  "Overlok & Bakım",
  "Personel Gideri",
  "Elektrik / Su / İnternet",
  "Reklam & Pazarlama",
  "Mağaza Genel Gider",
];

const inputCls =
  "w-full border border-white/20 bg-[#14181f] px-3 py-2 text-base text-white placeholder:text-muted focus:border-brand-500 focus:outline-none sm:text-xs";

export function AdminExpenseForm() {
  const [state, formAction, isPending] = useActionState(
    createExpenseAction,
    initialState
  );
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form
      action={formAction}
      className="space-y-4 border border-white/10 bg-[#1b2028] p-5"
    >
      <h2 className="border-b border-white/10 pb-3 font-serif text-lg text-white">
        Yeni İşletme Gideri Kaydet
      </h2>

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

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label
            htmlFor="exp-cat"
            className="mb-1 block text-[11px] text-fog uppercase"
          >
            Gider Kategorisi
          </label>
          <select id="exp-cat" name="category" className={inputCls}>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c} className="bg-[#14181f]">
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="exp-amt"
            className="mb-1 block text-[11px] text-fog uppercase"
          >
            Tutar (₺) *
          </label>
          <input
            id="exp-amt"
            name="amountTl"
            type="number"
            step="0.01"
            min={1}
            required
            placeholder="0.00"
            className={inputCls}
          />
        </div>

        <div>
          <label
            htmlFor="exp-pay"
            className="mb-1 block text-[11px] text-fog uppercase"
          >
            Ödeme Yöntemi
          </label>
          <select id="exp-pay" name="paymentMethod" className={inputCls}>
            <option value="cash" className="bg-[#14181f]">
              Nakit
            </option>
            <option value="transfer" className="bg-[#14181f]">
              Havale / EFT
            </option>
            <option value="card" className="bg-[#14181f]">
              Kart
            </option>
            <option value="other" className="bg-[#14181f]">
              Diğer
            </option>
          </select>
        </div>

        <div>
          <label
            htmlFor="exp-date"
            className="mb-1 block text-[11px] text-fog uppercase"
          >
            Tarih
          </label>
          <input
            id="exp-date"
            name="expenseDate"
            type="date"
            defaultValue={today}
            className={inputCls}
          />
        </div>

        <div>
          <label
            htmlFor="exp-desc"
            className="mb-1 block text-[11px] text-fog uppercase"
          >
            Açıklama *
          </label>
          <input
            id="exp-desc"
            name="description"
            required
            placeholder="Ör: Depo sevkiyat ücreti"
            className={inputCls}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center gap-1.5 bg-brand-600 px-5 py-2.5 text-xs font-semibold tracking-wider text-white uppercase hover:bg-brand-700 disabled:opacity-50"
      >
        <Plus aria-hidden className="size-4" />
        {isPending ? "Kaydediliyor..." : "Gideri Kaydet"}
      </button>
    </form>
  );
}
