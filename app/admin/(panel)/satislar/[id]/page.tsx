import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintReceiptButton } from "@/components/admin/print-receipt-button";
import { SaleManagePanel } from "@/components/admin/sale-manage-panel";
import { getAdminSaleById } from "@/features/sales/actions";
import { getDynamicStoreSettings } from "@/features/settings/queries";
import { formatCurrencyFromKurus, formatDateTR } from "@/lib/format";

const PAYMENT_LABELS: Record<string, string> = {
  cash: "Nakit",
  card: "Kredi / Banka Kartı",
  transfer: "Havale / EFT",
  other: "Diğer",
};

type Params = Promise<{ id: string }>;

export default async function AdminSaleReceiptPage({
  params,
}: {
  params: Params;
}) {
  const { id } = await params;
  const [sale, settings] = await Promise.all([
    getAdminSaleById(id),
    getDynamicStoreSettings(),
  ]);

  if (!sale) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between print:hidden">
        <Link
          href="/admin/satislar"
          className="text-xs text-fog hover:text-white"
        >
          ← Satış Ekranına Dön
        </Link>
        <PrintReceiptButton />
      </div>

      <SaleManagePanel
        saleId={sale.id}
        status={sale.status}
        customerName={sale.customerName}
        customerPhone={sale.customerPhone}
        note={sale.note}
        paymentMethod={sale.paymentMethod}
      />

      <div className="border border-white/15 bg-[#1b2028] p-7 text-xs print:border-stone-300 print:bg-white print:text-black">
        <div className="flex items-start justify-between border-b border-white/15 pb-5 print:border-stone-300">
          <div>
            <p className="font-serif text-2xl text-white print:text-black">
              {settings.storeName}
            </p>
            <p className="mt-1 text-muted print:text-stone-600">
              {settings.address} {settings.phone ? `· ${settings.phone}` : ""}
            </p>
            <p className="mt-0.5 text-[10px] text-muted uppercase">
              Mağaza İçi Satış Özeti / Bilgi Fişi (Resmî Mali Fatura Değildir)
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-sm font-semibold text-white print:text-black">
              {sale.receiptNo}
            </p>
            <p className="mt-1 text-muted">{formatDateTR(sale.soldAt)}</p>
            <span className="mt-1 inline-block border border-white/20 px-2 py-0.5 text-[10px] uppercase">
              {sale.status === "completed"
                ? "Tamamlandı"
                : sale.status === "returned"
                  ? "İade Alındı"
                  : "İptal Edildi"}
            </span>
          </div>
        </div>

        <div className="mt-4 grid gap-2 border-b border-white/10 pb-4 sm:grid-cols-2 print:border-stone-200">
          <div>
            <span className="text-muted">Müşteri: </span>
            <span className="text-white print:text-black">
              {sale.customerName || "Mağaza Müşterisi"}
            </span>
            {sale.customerPhone && (
              <span className="block text-muted">
                Tel: {sale.customerPhone}
              </span>
            )}
          </div>
          <div className="sm:text-right">
            <span className="text-muted">Ödeme Yöntemi: </span>
            <span className="text-white print:text-black">
              {PAYMENT_LABELS[sale.paymentMethod] ?? sale.paymentMethod}
            </span>
            <span className="block text-muted">Personel: {sale.soldByName}</span>
          </div>
        </div>

        <table className="mt-4 w-full text-left">
          <thead className="border-b border-white/10 text-[11px] text-muted uppercase print:border-stone-300">
            <tr>
              <th className="py-2">Ürün / Ölçü</th>
              <th className="py-2 text-center">Adet</th>
              <th className="py-2 text-right">Birim Fiyat</th>
              <th className="py-2 text-right">Tutar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 print:divide-stone-200">
            {sale.items.map((it) => (
              <tr key={it.id}>
                <td className="py-2.5">
                  <p className="font-medium text-white print:text-black">
                    {it.productNameSnapshot}
                  </p>
                  <p className="text-[11px] text-muted">
                    {it.skuSnapshot} · {it.sizeSnapshot}
                  </p>
                </td>
                <td className="py-2.5 text-center tabular-nums">
                  {it.quantity}
                </td>
                <td className="py-2.5 text-right tabular-nums">
                  {formatCurrencyFromKurus(it.unitPriceSnapshotKurus)}
                </td>
                <td className="py-2.5 text-right font-medium text-white tabular-nums print:text-black">
                  {formatCurrencyFromKurus(it.lineTotalKurus)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-5 space-y-1.5 border-t border-white/15 pt-4 text-right tabular-nums print:border-stone-300">
          <p className="text-fog print:text-stone-700">
            Ara Toplam: {formatCurrencyFromKurus(sale.subtotalKurus)}
          </p>
          {sale.discountKurus > 0 && (
            <p className="text-amber-300 print:text-stone-700">
              İndirim: −{formatCurrencyFromKurus(sale.discountKurus)}
            </p>
          )}
          <p className="font-serif text-xl text-white print:text-black">
            Genel Toplam: {formatCurrencyFromKurus(sale.totalKurus)}
          </p>
        </div>

        {sale.note && (
          <p className="mt-4 border-t border-white/10 pt-3 text-fog print:border-stone-200 print:text-stone-700">
            <strong>Not:</strong> {sale.note}
          </p>
        )}

        {sale.cancelledReason && (
          <p className="mt-3 border border-red-400/35 bg-red-950/30 p-2.5 text-red-200">
            <strong>İade / İptal Nedeni:</strong> {sale.cancelledReason}
          </p>
        )}
      </div>
    </div>
  );
}
