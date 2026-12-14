import type {
  CategoryStockPoint,
  DailySalesPoint,
} from "@/features/reports/queries";
import { formatCurrencyFromKurus, formatNumberTR } from "@/lib/format";
import type { PaymentMethod } from "@/types/admin";

interface OverviewChartsProps {
  categoryBreakdown: CategoryStockPoint[];
  dailySales7d: DailySalesPoint[];
  healthyStockCount: number;
  lowStockCount: number;
  outOfStockCount: number;
  totalActiveModels: number;
  isOwner: boolean;
  paymentBreakdown30d?: Record<PaymentMethod, number>;
}

const BAR_COLORS = ["#d98a70", "#60a5fa", "#34d399", "#fbbf24"];

export function OverviewCharts({
  categoryBreakdown,
  dailySales7d,
  healthyStockCount,
  lowStockCount,
  outOfStockCount,
  totalActiveModels,
  isOwner,
  paymentBreakdown30d,
}: OverviewChartsProps) {
  const maxCategoryPieces = Math.max(
    1,
    ...categoryBreakdown.map((c) => c.pieces)
  );
  const maxDailyMetric = Math.max(
    1,
    ...dailySales7d.map((d) => (isOwner ? d.revenueKurus : d.soldCount))
  );

  const safeTotalModels = Math.max(1, totalActiveModels);
  const healthyPct = Math.round((healthyStockCount / safeTotalModels) * 100);
  const lowPct = Math.round((lowStockCount / safeTotalModels) * 100);
  const outPct = Math.max(0, 100 - healthyPct - lowPct);

  const paymentTotal = paymentBreakdown30d
    ? Object.values(paymentBreakdown30d).reduce((a, b) => a + b, 0)
    : 0;

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* Sol Kart: Kategoriye Göre Stok Dağılımı + Stok Sağlığı */}
      <section className="space-y-4 border border-white/10 bg-[#1b2028] p-4 sm:p-5 lg:col-span-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <div>
            <h2 className="font-serif text-base text-white sm:text-lg">
              Kategoriye Göre Stok Dağılımı
            </h2>
            <p className="text-[11px] text-muted">
              Dükkandaki halı adedi ve toplam m² oranı
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {categoryBreakdown.map((cat, idx) => {
            const pct = Math.max(
              6,
              Math.round((cat.pieces / maxCategoryPieces) * 100)
            );
            const color = BAR_COLORS[idx % BAR_COLORS.length] ?? "#d98a70";
            return (
              <div key={cat.slug} className="space-y-1 text-xs">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-medium text-white">
                    {cat.name}
                  </span>
                  <span className="shrink-0 text-[11px] text-fog tabular-nums">
                    {formatNumberTR(cat.pieces)} ad. ·{" "}
                    {formatNumberTR(cat.areaM2)} m²
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden bg-white/[0.06]">
                  <div
                    className="h-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: color }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Stok Sağlığı Segment Çubuğu */}
        <div className="space-y-2 border-t border-white/10 pt-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-fog">Model Stok Sağlığı</span>
            <span className="text-muted tabular-nums">
              {healthyStockCount} normal · {lowStockCount} kritik ·{" "}
              {outOfStockCount} tükendi
            </span>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden bg-white/[0.05]">
            {healthyPct > 0 && (
              <div
                style={{ width: `${healthyPct}%` }}
                className="bg-emerald-500/80"
                title={`Normal stok: ${healthyStockCount}`}
              />
            )}
            {lowPct > 0 && (
              <div
                style={{ width: `${lowPct}%` }}
                className="bg-amber-400/85"
                title={`Kritik az stok: ${lowStockCount}`}
              />
            )}
            {outPct > 0 && (
              <div
                style={{ width: `${outPct}%` }}
                className="bg-red-400/85"
                title={`Tükendi: ${outOfStockCount}`}
              />
            )}
          </div>
        </div>
      </section>

      {/* Sağ Kart: Son 7 Gün Satış Trendi */}
      <section className="flex flex-col justify-between space-y-4 border border-white/10 bg-[#1b2028] p-4 sm:p-5 lg:col-span-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <div>
            <h2 className="font-serif text-base text-white sm:text-lg">
              {isOwner
                ? "Son 7 Gün Satış Cirosu"
                : "Son 7 Gün Satılan Halı Adedi"}
            </h2>
            <p className="text-[11px] text-muted">
              Günlük tamamlanan mağaza içi kasa performansı
            </p>
          </div>
        </div>

        {/* 7 Günlük Sütun Grafik */}
        <div className="grid h-36 grid-cols-7 items-end gap-2 pt-4 sm:h-40 sm:gap-3">
          {dailySales7d.map((day) => {
            const val = isOwner ? day.revenueKurus : day.soldCount;
            const heightPct =
              val > 0 ? Math.max(14, Math.round((val / maxDailyMetric) * 100)) : 4;
            return (
              <div
                key={day.dateKey}
                className="flex h-full flex-col items-center justify-end gap-1.5"
              >
                <span className="text-[9px] text-fog tabular-nums sm:text-[10px]">
                  {val > 0
                    ? isOwner
                      ? `${Math.round(day.revenueKurus / 100_000)}b`
                      : `${day.soldCount}`
                    : "·"}
                </span>
                <div className="flex w-full flex-1 items-end justify-center">
                  <div
                    className={`w-full max-w-[26px] transition-all duration-500 ${
                      val > 0
                        ? "bg-gradient-to-t from-brand-700 to-brand-500"
                        : "bg-white/10"
                    }`}
                    style={{ height: `${heightPct}%` }}
                    title={
                      isOwner
                        ? `${day.label}: ${formatCurrencyFromKurus(day.revenueKurus)}`
                        : `${day.label}: ${day.soldCount} halı`
                    }
                  />
                </div>
                <span className="text-[10px] text-muted capitalize">
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Tahsilat Yöntemi Dağılımı (Yalnızca Owner) */}
        {isOwner && paymentBreakdown30d && (
          <div className="space-y-2 border-t border-white/10 pt-3 text-[11px]">
            <div className="flex items-center justify-between">
              <span className="font-medium text-fog">
                Son 30 Gün Tahsilat Dağılımı
              </span>
              <span className="text-muted tabular-nums">
                Toplam: {formatCurrencyFromKurus(paymentTotal)}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: "card" as const, label: "Kart", color: "bg-brand-500" },
                { key: "cash" as const, label: "Nakit", color: "bg-emerald-400" },
                {
                  key: "transfer" as const,
                  label: "Havale",
                  color: "bg-sky-400",
                },
              ].map((pm) => {
                const amount = paymentBreakdown30d[pm.key] ?? 0;
                const pct =
                  paymentTotal > 0 ? Math.round((amount / paymentTotal) * 100) : 0;
                return (
                  <div
                    key={pm.key}
                    className="border border-white/10 bg-[#151920] px-2.5 py-2"
                  >
                    <div className="flex items-center gap-1.5 text-muted">
                      <span className={`size-2 rounded-full ${pm.color}`} />
                      <span>{pm.label}</span>
                      <span className="ml-auto text-fog">%{pct}</span>
                    </div>
                    <p className="mt-1 truncate font-medium text-white tabular-nums">
                      {formatCurrencyFromKurus(amount)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
