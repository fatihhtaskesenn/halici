import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Boxes,
  Globe,
  Layers,
  Plus,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import { OverviewCharts } from "@/components/admin/overview-charts";
import { requireAdminUser } from "@/features/auth/session";
import { getShopOverviewStats } from "@/features/reports/queries";
import {
  formatCurrencyFromKurus,
  formatDateTR,
  formatNumberTR,
} from "@/lib/format";

const MOVEMENT_LABELS: Record<string, string> = {
  purchase: "Mal Girişi",
  sale: "Satış Çıkışı",
  return: "İade Girişi",
  adjustment: "Sayım / Düzeltme",
  damage: "Fire / Hasar",
};

const PAYMENT_LABELS: Record<string, string> = {
  cash: "Nakit",
  card: "Kart",
  transfer: "Havale / EFT",
  other: "Diğer",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const [user, stats, params] = await Promise.all([
    requireAdminUser(),
    getShopOverviewStats(),
    searchParams,
  ]);
  const restrictedWarning = params.yetki === "kisitli";

  return (
    <div className="space-y-5 sm:space-y-7">
      {restrictedWarning && (
        <div
          role="alert"
          className="border border-amber-400/40 bg-amber-950/40 p-3.5 text-xs text-amber-200"
        >
          Bu alana yalnızca <strong>Mağaza Sahibi</strong> rolü erişebilir.
        </div>
      )}

      {/* Üst Başlık ve Hızlı İşlemler */}
      <div className="flex flex-col justify-between gap-3.5 border-b border-white/10 pb-4 sm:flex-row sm:items-end sm:pb-5">
        <div>
          <p className="text-[10px] font-medium tracking-[0.2em] text-brand-500 uppercase sm:text-[11px]">
            İşletme Kontrol Merkezi
          </p>
          <h1 className="mt-0.5 font-serif text-2xl text-white sm:mt-1 sm:text-3xl">
            Mağaza ve Vitrin Özeti
          </h1>
          <p className="mt-0.5 text-[11px] text-fog sm:mt-1 sm:text-xs">
            Dükkandaki halı adetleri, m² büyüklüğü, vitrin durumu ve kasa
            grafikleri.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
          <Link
            href="/admin/satislar"
            className="inline-flex items-center justify-center gap-1.5 bg-brand-600 px-2.5 py-2 text-center text-[11px] font-semibold tracking-wider text-white uppercase transition-colors hover:bg-brand-700 sm:px-4 sm:py-2.5 sm:text-xs"
          >
            <ShoppingBag aria-hidden className="size-3.5 shrink-0" />
            <span>Satış</span>
          </Link>
          <Link
            href="/admin/urunler/yeni"
            className="inline-flex items-center justify-center gap-1.5 border border-white/20 bg-white/[0.04] px-2.5 py-2 text-center text-[11px] font-medium tracking-wider text-white uppercase transition-colors hover:bg-white/10 sm:px-4 sm:py-2.5 sm:text-xs"
          >
            <Plus aria-hidden className="size-3.5 shrink-0" />
            <span>Halı Ekle</span>
          </Link>
          <Link
            href="/admin/stok"
            className="inline-flex items-center justify-center gap-1.5 border border-white/20 bg-white/[0.04] px-2.5 py-2 text-center text-[11px] font-medium tracking-wider text-white uppercase transition-colors hover:bg-white/10 sm:px-4 sm:py-2.5 sm:text-xs"
          >
            <Boxes aria-hidden className="size-3.5 shrink-0" />
            <span>Stok</span>
          </Link>
        </div>
      </div>

      {/* Ana KPI Kartları (Mobilde 2x2 kompakt) */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
        <div className="border border-white/10 bg-[#1b2028] p-3.5 sm:p-5">
          <div className="flex items-center justify-between text-[11px] text-fog sm:text-xs">
            <span className="truncate">Toplam Halı</span>
            <Boxes aria-hidden className="size-3.5 shrink-0 text-brand-500 sm:size-4" />
          </div>
          <p className="mt-2 font-serif text-2xl text-white tabular-nums sm:mt-3 sm:text-3xl">
            {formatNumberTR(stats.totalStockPieces)}{" "}
            <span className="text-xs font-normal text-fog sm:text-sm">ad.</span>
          </p>
          <p className="mt-1 truncate text-[11px] text-muted tabular-nums sm:text-xs">
            {formatNumberTR(stats.totalStockAreaM2)} m² · {stats.totalActiveModels}{" "}
            model
          </p>
        </div>

        <div className="border border-white/10 bg-[#1b2028] p-3.5 sm:p-5">
          <div className="flex items-center justify-between text-[11px] text-fog sm:text-xs">
            <span className="truncate">Vitrin & Kanal</span>
            <Globe aria-hidden className="size-3.5 shrink-0 text-emerald-400 sm:size-4" />
          </div>
          <p className="mt-2 font-serif text-2xl text-white tabular-nums sm:mt-3 sm:text-3xl">
            {stats.publishedVitrinCount}{" "}
            <span className="text-xs font-normal text-fog sm:text-sm">
              yayında
            </span>
          </p>
          <p className="mt-1 truncate text-[11px] text-muted sm:text-xs">
            {stats.connectedMarketplacesCount} pazaryeri ·{" "}
            <Link
              href="/admin/vitrin"
              className="text-brand-500 hover:underline"
            >
              Bağla →
            </Link>
          </p>
        </div>

        <div className="border border-white/10 bg-[#1b2028] p-3.5 sm:p-5">
          <div className="flex items-center justify-between text-[11px] text-fog sm:text-xs">
            <span className="truncate">Stok Uyarısı</span>
            <AlertTriangle aria-hidden className="size-3.5 shrink-0 text-amber-400 sm:size-4" />
          </div>
          <p className="mt-2 font-serif text-2xl text-amber-300 tabular-nums sm:mt-3 sm:text-3xl">
            {stats.lowStockProducts.length}{" "}
            <span className="text-xs font-normal text-fog sm:text-sm">kritik</span>
          </p>
          <p className="mt-1 truncate text-[11px] text-muted sm:text-xs">
            {stats.outOfStockProducts.length} model tükendi
          </p>
        </div>

        {user.role === "owner" && stats.ownerFinancials ? (
          <div className="border border-brand-500/30 bg-[#1b2028] p-3.5 sm:p-5">
            <div className="flex items-center justify-between text-[11px] text-fog sm:text-xs">
              <span className="truncate">30 Gün Ciro</span>
              <TrendingUp aria-hidden className="size-3.5 shrink-0 text-brand-500 sm:size-4" />
            </div>
            <p className="mt-2 truncate font-serif text-xl text-white tabular-nums sm:mt-3 sm:text-2xl">
              {formatCurrencyFromKurus(stats.ownerFinancials.monthRevenueKurus)}
            </p>
            <p className="mt-1 truncate text-[11px] text-emerald-300/90 tabular-nums sm:text-xs">
              Brüt kâr:{" "}
              {formatCurrencyFromKurus(
                stats.ownerFinancials.monthEstimatedGrossProfitKurus
              )}
            </p>
          </div>
        ) : (
          <div className="border border-white/10 bg-[#1b2028] p-3.5 sm:p-5">
            <div className="flex items-center justify-between text-[11px] text-fog sm:text-xs">
              <span className="truncate">Katalog</span>
              <Layers aria-hidden className="size-3.5 shrink-0 text-brand-500 sm:size-4" />
            </div>
            <p className="mt-2 font-serif text-xl text-white sm:mt-3 sm:text-2xl">
              {stats.totalActiveModels} Model
            </p>
            <Link
              href="/admin/urunler"
              className="mt-1 inline-flex items-center gap-1 text-[11px] text-brand-500 hover:underline sm:text-xs"
            >
              Listeyi aç <ArrowUpRight aria-hidden className="size-3" />
            </Link>
          </div>
        )}
      </div>

      {/* Yönetici Stok Maliyet Özeti (Mobilde kompakt 3'lü) */}
      {user.role === "owner" && stats.ownerFinancials && (
        <div className="grid grid-cols-3 gap-2 border border-white/10 bg-[#171c23] p-3 sm:gap-4 sm:p-5">
          <div>
            <p className="text-[10px] tracking-wider text-muted uppercase sm:text-[11px]">
              Bugün Ciro
            </p>
            <p className="mt-1 truncate font-serif text-sm text-white tabular-nums sm:text-xl">
              {formatCurrencyFromKurus(stats.ownerFinancials.todayRevenueKurus)}
            </p>
          </div>
          <div>
            <p className="text-[10px] tracking-wider text-muted uppercase sm:text-[11px]">
              Stok Maliyeti
            </p>
            <p className="mt-1 truncate font-serif text-sm text-white tabular-nums sm:text-xl">
              {formatCurrencyFromKurus(
                stats.ownerFinancials.totalStockCostValueKurus
              )}
            </p>
          </div>
          <div>
            <p className="text-[10px] tracking-wider text-muted uppercase sm:text-[11px]">
              Etiket Değeri
            </p>
            <p className="mt-1 truncate font-serif text-sm text-brand-500 tabular-nums sm:text-xl">
              {formatCurrencyFromKurus(
                stats.ownerFinancials.totalStockRetailValueKurus
              )}
            </p>
          </div>
        </div>
      )}

      {/* Görsel Grafikler */}
      <OverviewCharts
        categoryBreakdown={stats.categoryBreakdown}
        dailySales7d={stats.dailySales7d}
        healthyStockCount={stats.healthyStockCount}
        lowStockCount={stats.lowStockProducts.length}
        outOfStockCount={stats.outOfStockProducts.length}
        totalActiveModels={stats.totalActiveModels}
        isOwner={user.role === "owner"}
        paymentBreakdown30d={stats.ownerFinancials?.paymentBreakdown30d}
      />

      {/* Kritik & Tükenen Stok Listesi + Son Satışlar */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="border border-white/10 bg-[#1b2028] p-5 lg:col-span-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
            <h2 className="font-serif text-lg text-white">
              Kritik ve Tükenen Halılar
            </h2>
            <Link
              href="/admin/stok?durum=kritik"
              className="text-xs text-brand-500 hover:underline"
            >
              Tüm stokları gör →
            </Link>
          </div>

          <div className="mt-4 divide-y divide-white/10 text-xs">
            {[...stats.outOfStockProducts, ...stats.lowStockProducts]
              .slice(0, 7)
              .map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/admin/urunler/${p.id}`}
                      className="block truncate font-medium text-white hover:text-brand-500"
                    >
                      {p.name}
                    </Link>
                    <p className="text-[11px] text-muted">
                      {p.sku} · {p.widthCm}×{p.lengthCm} cm ·{" "}
                      {p.rackLocation || "Konumsuz"}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 border px-2 py-0.5 text-[11px] font-medium tabular-nums ${
                      p.stockQty === 0
                        ? "border-red-400/40 bg-red-950/40 text-red-200"
                        : "border-amber-400/40 bg-amber-950/40 text-amber-200"
                    }`}
                  >
                    {p.stockQty === 0 ? "Tükendi (0)" : `Az Stok (${p.stockQty})`}
                  </span>
                </div>
              ))}
            {stats.outOfStockProducts.length === 0 &&
              stats.lowStockProducts.length === 0 && (
                <p className="py-6 text-center text-muted">
                  Kritik seviyede veya tükenen halı bulunmuyor.
                </p>
              )}
          </div>
        </section>

        <section className="border border-white/10 bg-[#1b2028] p-5 lg:col-span-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
            <h2 className="font-serif text-lg text-white">
              Son Mağaza Satışları
            </h2>
            <Link
              href="/admin/satislar"
              className="text-xs text-brand-500 hover:underline"
            >
              Satış ekranı →
            </Link>
          </div>

          <div className="mt-4 divide-y divide-white/10 text-xs">
            {stats.recentSales.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <Link
                    href={`/admin/satislar/${s.id}`}
                    className="font-medium text-white hover:text-brand-500"
                  >
                    {s.receiptNo}
                  </Link>
                  <p className="truncate text-[11px] text-muted">
                    {formatDateTR(s.soldAt)} ·{" "}
                    {PAYMENT_LABELS[s.paymentMethod] ?? s.paymentMethod} ·{" "}
                    {s.customerName || "Mağaza Müşterisi"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-white tabular-nums">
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
                        ? "İade"
                        : "İptal"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Son Stok Hareketleri */}
      <section className="border border-white/10 bg-[#1b2028] p-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
          <h2 className="font-serif text-lg text-white">
            Son Stok Hareketleri
          </h2>
          <Link
            href="/admin/stok"
            className="text-xs text-brand-500 hover:underline"
          >
            Tüm hareket geçmişi →
          </Link>
        </div>

        {/* Mobil Son Stok Hareketleri */}
        <div className="mt-3 space-y-2 md:hidden">
          {stats.recentMovements.map((m) => (
            <div
              key={m.id}
              className="flex items-start justify-between gap-2 border border-white/10 bg-[#151920] p-3 text-xs"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-white">
                  {m.productSku} — {m.productName}
                </p>
                <p className="text-[11px] text-muted">
                  {formatDateTR(m.createdAt)} ·{" "}
                  {MOVEMENT_LABELS[m.movementType] ?? m.movementType}
                </p>
              </div>
              <div className="shrink-0 text-right tabular-nums">
                <span
                  className={`block font-semibold ${
                    m.deltaQty > 0 ? "text-emerald-300" : "text-amber-300"
                  }`}
                >
                  {m.deltaQty > 0 ? `+${m.deltaQty}` : m.deltaQty}
                </span>
                <span className="text-[10px] text-muted">
                  Yeni: {m.nextQty}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 hidden overflow-x-auto md:block">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead className="border-b border-white/10 text-[11px] text-muted uppercase">
              <tr>
                <th className="pb-2.5">Tarih</th>
                <th className="pb-2.5">SKU & Halı</th>
                <th className="pb-2.5">İşlem</th>
                <th className="pb-2.5 text-right">Değişim</th>
                <th className="pb-2.5 text-right">Yeni Stok</th>
                <th className="pb-2.5 pl-4">Açıklama</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {stats.recentMovements.map((m) => (
                <tr key={m.id}>
                  <td className="py-2.5 text-muted">
                    {formatDateTR(m.createdAt)}
                  </td>
                  <td className="py-2.5 font-medium text-white">
                    {m.productSku} — {m.productName}
                  </td>
                  <td className="py-2.5 text-fog">
                    {MOVEMENT_LABELS[m.movementType] ?? m.movementType}
                  </td>
                  <td
                    className={`py-2.5 text-right font-medium tabular-nums ${
                      m.deltaQty > 0 ? "text-emerald-300" : "text-amber-300"
                    }`}
                  >
                    {m.deltaQty > 0 ? `+${m.deltaQty}` : m.deltaQty}
                  </td>
                  <td className="py-2.5 text-right text-white tabular-nums">
                    {m.nextQty} adet
                  </td>
                  <td className="max-w-xs truncate py-2.5 pl-4 text-muted">
                    {m.note}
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
