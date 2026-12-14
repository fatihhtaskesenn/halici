import Link from "next/link";
import { PosSaleBuilder } from "@/components/admin/pos-sale-builder";
import { getAdminProducts } from "@/features/products/admin-queries";
import {
  cancelOrReturnSaleAction,
  getAdminSales,
} from "@/features/sales/actions";
import { formatCurrencyFromKurus, formatDateTR } from "@/lib/format";

const PAYMENT_LABELS: Record<string, string> = {
  cash: "Nakit",
  card: "Kart",
  transfer: "Havale / EFT",
  other: "Diğer",
};

export default async function AdminSalesPage() {
  const [products, sales] = await Promise.all([
    getAdminProducts(),
    getAdminSales(),
  ]);

  return (
    <div className="space-y-6">
      <div className="border-b border-white/10 pb-5">
        <p className="text-[11px] font-medium tracking-[0.2em] text-brand-500 uppercase">
          Mağaza İçi Kasa & Satış
        </p>
        <h1 className="mt-1 font-serif text-3xl text-white">
          Satış Ekranı ve Satış Geçmişi
        </h1>
        <p className="mt-1 text-xs text-fog">
          Satış tamamlandığında halı stoku otomatik düşer; iade ve iptal
          işlemlerinde stok izlenebilir şekilde geri eklenir.
        </p>
      </div>

      <PosSaleBuilder products={products} />

      {/* Satış Geçmişi */}
      <section className="border border-white/10 bg-[#1b2028] p-4 sm:p-5">
        <h2 className="border-b border-white/10 pb-3 font-serif text-lg text-white">
          Satış Geçmişi ({sales.length} kayıt)
        </h2>

        {/* Mobil Satış Kartları (Kaydırmasız) */}
        <div className="mt-3 space-y-2.5 md:hidden">
          {sales.map((s) => (
            <div
              key={s.id}
              className="space-y-2 border border-white/10 bg-[#151920] p-3.5 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link
                    href={`/admin/satislar/${s.id}`}
                    className="font-medium text-white hover:text-brand-500"
                  >
                    {s.receiptNo}
                  </Link>
                  <p className="text-[11px] text-muted">
                    {formatDateTR(s.soldAt)} · {s.soldByName}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-white tabular-nums">
                    {formatCurrencyFromKurus(s.totalKurus)}
                  </p>
                  <span
                    className={`text-[10px] uppercase ${
                      s.status === "completed"
                        ? "text-emerald-300"
                        : "text-red-300"
                    }`}
                  >
                    {s.status === "completed"
                      ? "Tamamlandı"
                      : s.status === "returned"
                        ? "İade Alındı"
                        : "İptal"}
                  </span>
                </div>
              </div>

              <div className="text-[11px] text-fog">
                <span className="block">
                  {s.customerName || "Mağaza Müşterisi"} ·{" "}
                  {PAYMENT_LABELS[s.paymentMethod] ?? s.paymentMethod}
                </span>
                {s.items.map((it) => (
                  <span key={it.id} className="block text-muted">
                    {it.quantity}× {it.skuSnapshot} ({it.sizeSnapshot})
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-white/10 pt-2">
                <Link
                  href={`/admin/satislar/${s.id}`}
                  className="border border-white/20 px-3 py-1 text-[11px] text-white"
                >
                  Fişi Gör
                </Link>
                {s.status === "completed" && (
                  <form action={cancelOrReturnSaleAction}>
                    <input type="hidden" name="saleId" value={s.id} />
                    <input
                      type="hidden"
                      name="nextStatus"
                      value="returned"
                    />
                    <button
                      type="submit"
                      className="border border-amber-400/35 px-2.5 py-1 text-[11px] text-amber-200"
                    >
                      İade Al
                    </button>
                  </form>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 hidden overflow-x-auto md:block">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="border-b border-white/10 text-[11px] text-muted uppercase">
              <tr>
                <th className="py-2.5">Fiş No & Tarih</th>
                <th className="py-2.5">Müşteri & Not</th>
                <th className="py-2.5">Kalemler</th>
                <th className="py-2.5">Ödeme</th>
                <th className="py-2.5 text-right">Toplam</th>
                <th className="py-2.5 text-center">Durum</th>
                <th className="py-2.5 text-right">Fiş / İade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {sales.map((s) => (
                <tr key={s.id} className="hover:bg-white/[0.02]">
                  <td className="py-3">
                    <Link
                      href={`/admin/satislar/${s.id}`}
                      className="font-medium text-white hover:text-brand-500"
                    >
                      {s.receiptNo}
                    </Link>
                    <p className="text-[11px] text-muted">
                      {formatDateTR(s.soldAt)} · {s.soldByName}
                    </p>
                  </td>
                  <td className="py-3 text-fog">
                    <span className="block">
                      {s.customerName || "Mağaza Müşterisi"}
                    </span>
                    {s.note && (
                      <span className="block max-w-[200px] truncate text-[11px] text-muted">
                        {s.note}
                      </span>
                    )}
                  </td>
                  <td className="py-3 text-fog">
                    {s.items.map((it) => (
                      <span key={it.id} className="block text-[11px]">
                        {it.quantity}× {it.skuSnapshot} ({it.sizeSnapshot})
                      </span>
                    ))}
                  </td>
                  <td className="py-3 text-fog">
                    {PAYMENT_LABELS[s.paymentMethod] ?? s.paymentMethod}
                  </td>
                  <td className="py-3 text-right font-semibold text-white tabular-nums">
                    {formatCurrencyFromKurus(s.totalKurus)}
                  </td>
                  <td className="py-3 text-center">
                    <span
                      className={`inline-block border px-2 py-0.5 text-[10px] uppercase ${
                        s.status === "completed"
                          ? "border-emerald-400/35 bg-emerald-950/35 text-emerald-200"
                          : "border-red-400/35 bg-red-950/35 text-red-200"
                      }`}
                    >
                      {s.status === "completed"
                        ? "Tamamlandı"
                        : s.status === "returned"
                          ? "İade Alındı"
                          : "İptal"}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        href={`/admin/satislar/${s.id}`}
                        className="border border-white/20 px-2.5 py-1 text-[11px] text-white hover:bg-white/10"
                      >
                        Fiş
                      </Link>
                      {s.status === "completed" && (
                        <form action={cancelOrReturnSaleAction}>
                          <input type="hidden" name="saleId" value={s.id} />
                          <input
                            type="hidden"
                            name="nextStatus"
                            value="returned"
                          />
                          <button
                            type="submit"
                            className="border border-amber-400/35 px-2 py-1 text-[11px] text-amber-200 hover:bg-amber-950/50"
                          >
                            İade Al
                          </button>
                        </form>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
