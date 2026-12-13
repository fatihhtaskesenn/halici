"use client";

import { useActionState, useState } from "react";
import { Pencil, RotateCcw, X } from "lucide-react";
import {
  cancelExpenseAction,
  restoreExpenseAction,
  updateExpenseAction,
  type ExpenseActionResult,
} from "@/features/expenses/actions";
import { formatCurrencyFromKurus, formatDateTR } from "@/lib/format";
import type { ExpenseRecord } from "@/types/admin";

const PAYMENT_LABELS: Record<string, string> = {
  cash: "Nakit",
  card: "Kart",
  transfer: "Havale / EFT",
  other: "Diğer",
};

const cellInput =
  "w-full border border-white/20 bg-[#13171e] px-2 py-1 text-[11px] text-white focus:border-brand-500 focus:outline-none";

function EditRow({
  exp,
  onDone,
}: {
  exp: ExpenseRecord;
  onDone: () => void;
}) {
  const [state, action, pending] = useActionState(
    async (prev: ExpenseActionResult, fd: FormData) => {
      const res = await updateExpenseAction(prev, fd);
      if (res.ok) onDone();
      return res;
    },
    { ok: false, message: "" }
  );

  return (
    <tr className="bg-brand-700/10">
      <td colSpan={6} className="py-2.5">
        <form action={action} className="grid gap-2 sm:grid-cols-12">
          <input type="hidden" name="expenseId" value={exp.id} />
          <input
            type="date"
            name="expenseDate"
            defaultValue={exp.expenseDate}
            className={`${cellInput} sm:col-span-2`}
          />
          <input
            name="category"
            defaultValue={exp.category}
            className={`${cellInput} sm:col-span-2`}
          />
          <input
            name="description"
            defaultValue={exp.description}
            className={`${cellInput} sm:col-span-3`}
          />
          <select
            name="paymentMethod"
            defaultValue={exp.paymentMethod}
            className={`${cellInput} sm:col-span-2`}
          >
            <option value="cash">Nakit</option>
            <option value="card">Kart</option>
            <option value="transfer">Havale / EFT</option>
            <option value="other">Diğer</option>
          </select>
          <input
            name="amountTl"
            type="number"
            step="0.01"
            min={1}
            defaultValue={(exp.amountKurus / 100).toFixed(2)}
            className={`${cellInput} sm:col-span-1`}
          />
          <div className="flex items-center gap-1 sm:col-span-2">
            <button
              type="submit"
              disabled={pending}
              className="bg-emerald-700 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-emerald-600 disabled:opacity-50"
            >
              Kaydet
            </button>
            <button
              type="button"
              onClick={onDone}
              className="border border-white/15 p-1 text-muted hover:text-white"
            >
              <X aria-hidden className="size-3" />
            </button>
          </div>
          {state.message && !state.ok && (
            <p className="text-[11px] text-red-300 sm:col-span-12">
              {state.message}
            </p>
          )}
        </form>
      </td>
    </tr>
  );
}

export function ExpenseTable({ expenses }: { expenses: ExpenseRecord[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <table className="w-full min-w-[720px] text-left text-xs">
      <thead className="border-b border-white/10 text-[11px] text-muted uppercase">
        <tr>
          <th className="py-2.5">Tarih</th>
          <th className="py-2.5">Kategori</th>
          <th className="py-2.5">Açıklama</th>
          <th className="py-2.5">Ödeme</th>
          <th className="py-2.5 text-right">Tutar</th>
          <th className="py-2.5 text-right">İşlem</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-white/10">
        {expenses.map((exp) =>
          editingId === exp.id ? (
            <EditRow
              key={exp.id}
              exp={exp}
              onDone={() => setEditingId(null)}
            />
          ) : (
            <tr key={exp.id} className={exp.isCancelled ? "opacity-45" : ""}>
              <td className="py-2.5 text-muted">
                {formatDateTR(exp.expenseDate)}
              </td>
              <td className="py-2.5 font-medium text-white">{exp.category}</td>
              <td className="py-2.5 text-fog">{exp.description}</td>
              <td className="py-2.5 text-muted">
                {PAYMENT_LABELS[exp.paymentMethod] ?? exp.paymentMethod}
              </td>
              <td className="py-2.5 text-right font-semibold text-white tabular-nums">
                {formatCurrencyFromKurus(exp.amountKurus)}
              </td>
              <td className="py-2.5 text-right">
                <div className="inline-flex items-center gap-1.5">
                  {exp.isCancelled ? (
                    <>
                      <span className="text-[11px] text-red-300">İptal</span>
                      <form action={restoreExpenseAction}>
                        <input type="hidden" name="expenseId" value={exp.id} />
                        <button
                          type="submit"
                          title="Gideri yeniden aktif et"
                          className="inline-flex items-center gap-1 border border-white/15 px-2 py-0.5 text-[11px] text-fog hover:text-white"
                        >
                          <RotateCcw aria-hidden className="size-3" />
                          Geri Al
                        </button>
                      </form>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setEditingId(exp.id)}
                        className="inline-flex items-center gap-1 border border-white/15 px-2 py-0.5 text-[11px] text-fog hover:text-white"
                      >
                        <Pencil aria-hidden className="size-3" />
                        Düzenle
                      </button>
                      <form action={cancelExpenseAction}>
                        <input type="hidden" name="expenseId" value={exp.id} />
                        <button
                          type="submit"
                          className="border border-red-400/35 px-2.5 py-0.5 text-[11px] text-red-200 hover:bg-red-950/50"
                        >
                          İptal Et
                        </button>
                      </form>
                    </>
                  )}
                </div>
              </td>
            </tr>
          )
        )}
      </tbody>
    </table>
  );
}
