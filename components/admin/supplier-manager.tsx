"use client";

import { useActionState, useState } from "react";
import { Pencil, Plus, Trash2, Truck, X } from "lucide-react";
import {
  createSupplierAction,
  deleteSupplierAction,
  updateSupplierAction,
  type SupplierActionResult,
  type SupplierWithProductCount,
} from "@/features/suppliers/actions";

const initial: SupplierActionResult = { ok: false, message: "" };

const inputCls =
  "w-full border border-white/20 bg-[#13171e] px-2.5 py-1.5 text-base text-white placeholder:text-muted focus:border-brand-500 focus:outline-none sm:text-xs";

function SupplierFields({ s }: { s?: SupplierWithProductCount }) {
  return (
    <>
      <input
        name="name"
        required
        minLength={2}
        defaultValue={s?.name ?? ""}
        placeholder="Firma adı *"
        className={inputCls}
      />
      <input
        name="contactName"
        defaultValue={s?.contactName ?? ""}
        placeholder="Yetkili kişi"
        className={inputCls}
      />
      <input
        name="phone"
        defaultValue={s?.phone ?? ""}
        placeholder="Telefon"
        className={inputCls}
      />
      <input
        name="city"
        defaultValue={s?.city ?? ""}
        placeholder="Şehir"
        className={inputCls}
      />
      <input
        name="notes"
        defaultValue={s?.notes ?? ""}
        placeholder="Not (ürün grubu, ödeme vadesi...)"
        className={`${inputCls} sm:col-span-2`}
      />
    </>
  );
}

function EditSupplierForm({
  s,
  onDone,
}: {
  s: SupplierWithProductCount;
  onDone: () => void;
}) {
  const [state, action, pending] = useActionState(
    async (prev: SupplierActionResult, fd: FormData) => {
      const res = await updateSupplierAction(prev, fd);
      if (res.ok) onDone();
      return res;
    },
    initial
  );

  return (
    <form action={action} className="space-y-2 py-3">
      <input type="hidden" name="id" value={s.id} />
      <div className="grid gap-2 sm:grid-cols-6">
        <SupplierFields s={s} />
      </div>
      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={pending}
          className="bg-emerald-700 px-3 py-1.5 text-[11px] font-medium text-white hover:bg-emerald-600 disabled:opacity-50"
        >
          {pending ? "Kaydediliyor..." : "Güncelle"}
        </button>
        <button
          type="button"
          onClick={onDone}
          className="inline-flex items-center gap-1 border border-white/15 px-2.5 py-1.5 text-[11px] text-fog hover:text-white"
        >
          <X aria-hidden className="size-3" /> İptal
        </button>
        {state.message && !state.ok && (
          <span className="text-[11px] text-red-300">{state.message}</span>
        )}
      </div>
    </form>
  );
}

export function SupplierManager({
  suppliers,
  isOwner,
}: {
  suppliers: SupplierWithProductCount[];
  isOwner: boolean;
}) {
  const [state, createAction, pending] = useActionState(
    createSupplierAction,
    initial
  );
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <section className="space-y-4 border border-white/10 bg-[#1b2028] p-5 text-xs">
      <div className="flex items-center gap-2 border-b border-white/10 pb-3">
        <Truck aria-hidden className="size-4 text-brand-500" />
        <h2 className="font-serif text-lg text-white">
          Tedarikçi & Toptancı Yönetimi ({suppliers.length})
        </h2>
      </div>

      <form
        action={createAction}
        className="space-y-2 border border-white/10 bg-[#151920] p-3.5"
      >
        <div className="grid gap-2 sm:grid-cols-6">
          <SupplierFields />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center gap-1.5 bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            <Plus aria-hidden className="size-3.5" />
            {pending ? "Ekleniyor..." : "Tedarikçi Ekle"}
          </button>
          {state.message && (
            <span
              className={`text-[11px] ${state.ok ? "text-emerald-300" : "text-red-300"}`}
            >
              {state.message}
            </span>
          )}
        </div>
      </form>

      <div className="divide-y divide-white/10">
        {suppliers.map((s) =>
          editingId === s.id ? (
            <EditSupplierForm
              key={s.id}
              s={s}
              onDone={() => setEditingId(null)}
            />
          ) : (
            <div
              key={s.id}
              className="flex flex-col justify-between gap-2 py-2.5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-white">{s.name}</span>
                  <span className="border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-fog tabular-nums">
                    {s.productCount} aktif halı
                  </span>
                  {s.city && (
                    <span className="text-[11px] text-muted">{s.city}</span>
                  )}
                </div>
                <p className="mt-0.5 text-[11px] text-muted">
                  {[s.contactName, s.phone, s.notes].filter(Boolean).join(" · ")}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditingId(s.id)}
                  className="inline-flex items-center gap-1 border border-white/15 bg-white/[0.03] px-2.5 py-1 text-[11px] text-fog hover:bg-white/10 hover:text-white"
                >
                  <Pencil aria-hidden className="size-3" /> Düzenle
                </button>
                {isOwner && (
                  <form action={deleteSupplierAction}>
                    <input type="hidden" name="id" value={s.id} />
                    <button
                      type="submit"
                      title="Tedarikçiyi sil (halı kayıtları korunur)"
                      className="border border-red-400/25 bg-red-950/20 p-1 text-red-300 hover:bg-red-950/50"
                    >
                      <Trash2 aria-hidden className="size-3.5" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          )
        )}
      </div>
    </section>
  );
}
