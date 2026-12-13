import Link from "next/link";
import { AdminExpenseForm } from "@/components/admin/expense-form";
import { requireOwnerUser } from "@/features/auth/session";
import {
  cancelExpenseAction,
  getAdminExpenses,
} from "@/features/expenses/actions";
import {
  getFinancialReport,
  type ReportRange,
} from "@/features/reports/queries";
import { formatCurrencyFromKurus, formatDateTR } from "@/lib/format";

const RANGES: { id: ReportRange; label: string }[] = [
  { id: "today", label: "Bugün" },
  { id: "7d", label: "Son 7 Gün" },
  { id: "30d", label: "Son 30 Gün" },
  { id: "all", label: "Tüm Zamanlar" },
];

const PAYMENT_LABELS: Record<string, string> = {
  cash: "Nakit",
  card: "Kart",
  transfer: "Havale / EFT",
  other: "Diğer",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminFinancePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await requireOwnerUser();
  const params = await searchParams;
  const rawRange = typeof params.donem === "string" ? params.donem : "30d";
  const range: ReportRange =
    rawRange === "today" ||
    rawRange === "7d" ||
    rawRange === "30d" ||
    rawRange === "all"
      ? rawRange
      : "30d";

  const [report, expenses] = await Promise.all([
    getFinancialReport(range),
    getAdminExpenses(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium tracking-[0.2em] text-brand-500 uppercase">
            Yalnızca Mağaza Sahibi · Finans Özeti
          </p>
          <h1 className="mt-1 font-serif text-3xl text-white">
            Ciro, Gider ve Tahmini Kâr Raporu
          </h1>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {RANGES.map((r) => (
            <Link
              key={r.id}
              href={`/admin/finans?donem=${r.id}`}
              className={`border px-3.5 py-1.5 text-xs ${
                range === r.id
                  ? "border-brand-500 bg-brand-700/30 font-medium text-white"
                  : "border-white/15 bg-[#1b2028] text-fog hover:text-white"
              }`}
            >
              {r.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Muhasebe Sınırı Notu */}
      <div className="border border-white/10 bg-[#171c23] p-3.5 text-[11px] leading-5 text-muted">
        <strong className="text-fog">Muhasebe Sınırı:</strong> Bu ekran mağaza
        içi satış, kasa ve kayıtlı alış maliyetlerine göre{" "}
        <strong>tahmini işletme takibi</strong> içindir; resmî muhasebe, vergi
        beyannamesi veya e-Fatura/e-Arşiv yerine geçmez.
      </div>

      {/* Finansal KPI Kartları */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border border-white/10 bg-[#1b2028] p-5">
          <p className="text-xs text-fog">Net Satış Cirosu</p>
          <p className="mt-2 font-serif text-2xl text-white tabular-nums">
            {formatCurrencyFromKurus(report.netRevenueKurus)}
          </p>
          <p className="mt-1 text-[11px] text-muted">
            {report.completedSaleCount} satış · {report.soldCarpetCount} halı ·
            Ort. {formatCurrencyFromKurus(report.averageSaleKurus)}
          </p>
        </div>

        <div className="border border-white/10 bg-[#1b2028] p-5">
          <p className="text-xs text-fog">
            Kayıtlı Maliyetlere Göre Tahmini Brüt Kâr
          </p>
          <p className="mt-2 font-serif text-2xl text-emerald-300 tabular-nums">
            {formatCurrencyFromKurus(report.estimatedGrossProfitKurus)}
          </p>
          <p className="mt-1 text-[11px] text-muted tabular-nums">
            Satılan ürün maliyeti:{" "}
            {formatCurrencyFromKurus(report.recordedCogsKurus)}
          </p>
        </div>

        <div className="border border-white/10 bg-[#1b2028] p-5">
          <p className="text-xs text-fog">Toplam İşletme Gideri</p>
          <p className="mt-2 font-serif text-2xl text-amber-300 tabular-nums">
            {formatCurrencyFromKurus(report.totalExpensesKurus)}
          </p>
          <p className="mt-1 text-[11px] text-muted">
            İade/iptal satışlar: {report.returnedOrCancelledCount} adet (
            {formatCurrencyFromKurus(report.returnedOrCancelledTotalKurus)})
          </p>
        </div>

        <div className="border border-brand-500/35 bg-[#1b2028] p-5">
          <p className="text-xs text-fog">Tahmini Net İşletme Sonucu</p>
          <p
            className={`mt-2 font-serif text-2xl tabular-nums ${
              report.estimatedNetOperatingKurus >= 0
                ? "text-white"
                : "text-red-300"
            }`}
          >
            {formatCurrencyFromKurus(report.estimatedNetOperatingKurus)}
          </p>
          <p className="mt-1 text-[11px] text-muted tabular-nums">
            Stok maliyet değeri:{" "}
            {formatCurrencyFromKurus(report.stockCostValueKurus)}
          </p>
        </div>
      </div>

      {/* Ödeme Yöntemi Dağılımı */}
      <div className="grid gap-4 border border-white/10 bg-[#1b2028] p-5 sm:grid-cols-4">
        {(["card", "cash", "transfer", "other"] as const).map((pm) => (
          <div key={pm}>
            <p className="text-[11px] text-muted uppercase">
              {PAYMENT_LABELS[pm]} Tahsilatı
            </p>
            <p className="mt-1 font-serif text-xl text-white tabular-nums">
              {formatCurrencyFromKurus(report.paymentBreakdown[pm])}
            </p>
          </div>
        ))}
      </div>

      {/* Gider Ekleme Formu */}
      <AdminExpenseForm />

      {/* Gider Kayıtları */}
      <section className="border border-white/10 bg-[#1b2028] p-5">
        <h2 className="border-b border-white/10 pb-3 font-serif text-lg text-white">
          Gider Kayıtları ({expenses.length})
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="border-b border-white/10 text-[11px] text-muted uppercase">
              <tr>
                <th className="py-2.5">Tarih</th>
                <th className="py-2.5">Kategori</th>
                <th className="py-2.5">Açıklama</th>
                <th className="py-2.5">Ödeme</th>
                <th className="py-2.5 text-right">Tutar</th>
                <th className="py-2.5 text-right">Durum / İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {expenses.map((exp) => (
                <tr
                  key={exp.id}
                  className={exp.isCancelled ? "opacity-45" : ""}
                >
                  <td className="py-2.5 text-muted">
                    {formatDateTR(exp.expenseDate)}
                  </td>
                  <td className="py-2.5 font-medium text-white">
                    {exp.category}
                  </td>
                  <td className="py-2.5 text-fog">{exp.description}</td>
                  <td className="py-2.5 text-muted">
                    {PAYMENT_LABELS[exp.paymentMethod] ?? exp.paymentMethod}
                  </td>
                  <td className="py-2.5 text-right font-semibold text-white tabular-nums">
                    {formatCurrencyFromKurus(exp.amountKurus)}
                  </td>
                  <td className="py-2.5 text-right">
                    {exp.isCancelled ? (
                      <span className="text-[11px] text-red-300">
                        İptal Edildi
                      </span>
                    ) : (
                      <form action={cancelExpenseAction}>
                        <input type="hidden" name="expenseId" value={exp.id} />
                        <button
                          type="submit"
                          className="border border-red-400/35 px-2.5 py-0.5 text-[11px] text-red-200 hover:bg-red-950/50"
                        >
                          İptal Et
                        </button>
                      </form>
                    )}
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
