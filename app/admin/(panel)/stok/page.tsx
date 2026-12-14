import Link from "next/link";
import { InventoryMovementForm } from "@/components/admin/inventory-movement-form";
import { MovementRowActions } from "@/components/admin/movement-row-actions";
import { SupplierManager } from "@/components/admin/supplier-manager";
import { requireAdminUser } from "@/features/auth/session";
import { getInventoryMovements } from "@/features/inventory/actions";
import { getAdminProducts } from "@/features/products/admin-queries";
import { getAdminSuppliers } from "@/features/suppliers/actions";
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

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminInventoryPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const [user, products, movements, suppliers, params] = await Promise.all([
    requireAdminUser(),
    getAdminProducts(),
    getInventoryMovements(80),
    getAdminSuppliers(),
    searchParams,
  ]);

  const isOwner = user.role === "owner";
  const statusFilter =
    typeof params.durum === "string" ? params.durum : "tumu";
  const q =
    typeof params.q === "string" ? params.q.trim().toLocaleLowerCase("tr-TR") : "";

  const totalPieces = products.reduce((sum, p) => sum + p.stockQty, 0);
  const totalM2 =
    Math.round(
      products.reduce(
        (sum, p) => sum + ((p.widthCm * p.lengthCm) / 10_000) * p.stockQty,
        0
      ) * 10
    ) / 10;
  const totalCostKurus = products.reduce(
    (sum, p) => sum + p.costKurus * p.stockQty,
    0
  );
  const lowCount = products.filter(
    (p) => p.stockQty > 0 && p.stockQty <= p.minStockQty
  ).length;
  const zeroCount = products.filter((p) => p.stockQty === 0).length;

  const filteredProducts = products.filter((p) => {
    if (statusFilter === "stokta" && p.stockQty <= 0) return false;
    if (
      statusFilter === "kritik" &&
      !(p.stockQty > 0 && p.stockQty <= p.minStockQty)
    ) {
      return false;
    }
    if (statusFilter === "tukendi" && p.stockQty !== 0) return false;
    if (q) {
      return [p.name, p.sku, p.barcode, p.rackLocation, p.supplierName].some(
        (f) => f.toLocaleLowerCase("tr-TR").includes(q)
      );
    }
    return true;
  });

  const tabs = [
    { id: "tumu", label: `Tümü (${products.length})` },
    {
      id: "stokta",
      label: `Stokta (${products.filter((p) => p.stockQty > 0).length})`,
    },
    { id: "kritik", label: `Kritik Az Stok (${lowCount})` },
    { id: "tukendi", label: `Tükenenler (${zeroCount})` },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-white/10 pb-5">
        <p className="text-[11px] font-medium tracking-[0.2em] text-brand-500 uppercase">
          Envanter & Depo Kontrolü
        </p>
        <h1 className="mt-1 font-serif text-3xl text-white">
          Dükkandaki Ürün Miktarları ve Stok Hareketleri
        </h1>
        <p className="mt-1 text-xs text-fog">
          Mağaza içi askı ve stantlardaki anlık halı adetleri, m² toplamı, mal
          girişi ve sayım geçmişi.
        </p>
      </div>

      {/* Özet Bant */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border border-white/10 bg-[#1b2028] p-4">
          <p className="text-[11px] text-muted uppercase">
            Dükkandaki Toplam Adet
          </p>
          <p className="mt-1.5 font-serif text-2xl text-white tabular-nums">
            {formatNumberTR(totalPieces)} adet
          </p>
        </div>
        <div className="border border-white/10 bg-[#1b2028] p-4">
          <p className="text-[11px] text-muted uppercase">
            Toplam Halı Metrekare
          </p>
          <p className="mt-1.5 font-serif text-2xl text-white tabular-nums">
            {formatNumberTR(totalM2)} m²
          </p>
        </div>
        <div className="border border-white/10 bg-[#1b2028] p-4">
          <p className="text-[11px] text-muted uppercase">
            Az Stok / Tükenen Model
          </p>
          <p className="mt-1.5 font-serif text-2xl text-amber-300 tabular-nums">
            {lowCount} kritik · {zeroCount} tükendi
          </p>
        </div>
        {isOwner && (
          <div className="border border-brand-500/30 bg-[#1b2028] p-4">
            <p className="text-[11px] text-muted uppercase">
              Toplam Stok Maliyet Değeri
            </p>
            <p className="mt-1.5 font-serif text-2xl text-brand-500 tabular-nums">
              {formatCurrencyFromKurus(totalCostKurus)}
            </p>
          </div>
        )}
      </div>

      {/* Stok Hareketi Formu */}
      <InventoryMovementForm products={products} isOwner={isOwner} />

      {/* Stok Miktar Tablosu */}
      <section className="space-y-3">
        {/* Filtre & Arama */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-1.5">
            {tabs.map((t) => (
              <Link
                key={t.id}
                href={`/admin/stok?durum=${t.id}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
                className={`rounded-full border px-3 py-1 text-[11px] transition-colors ${
                  statusFilter === t.id
                    ? "border-brand-500 bg-brand-700/30 font-medium text-white"
                    : "border-white/15 bg-[#1b2028] text-fog hover:text-white"
                }`}
              >
                {t.label}
              </Link>
            ))}
          </div>

          <form method="get" action="/admin/stok" className="flex w-full gap-2 sm:w-auto">
            <input type="hidden" name="durum" value={statusFilter} />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="SKU, askı no veya halı ara..."
              className="min-w-0 flex-1 border border-white/20 bg-[#14181f] px-3 py-2 text-xs text-white placeholder:text-muted sm:w-56 sm:py-1.5"
            />
            <button
              type="submit"
              className="shrink-0 border border-white/20 bg-white/[0.06] px-4 py-2 text-xs text-white sm:px-3 sm:py-1.5"
            >
              Ara
            </button>
          </form>
        </div>

        {/* Mobil Kart Görünümü (Sağa sola kaydırma gerektirmez) */}
        <div className="space-y-2.5 md:hidden">
          {filteredProducts.map((p) => {
            const totalItemM2 = (
              ((p.widthCm * p.lengthCm) / 10_000) *
              p.stockQty
            ).toFixed(1);
            return (
              <div
                key={p.id}
                className="space-y-2.5 border border-white/10 bg-[#1b2028] p-3.5 text-xs"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="min-w-0">
                    <p className="font-medium leading-snug text-white">
                      {p.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      {p.sku} · {p.widthCm} × {p.lengthCm} cm
                    </p>
                  </div>
                  <span
                    className={`shrink-0 border px-2 py-0.5 text-[11px] font-medium tabular-nums ${
                      p.stockQty === 0
                        ? "border-red-400/40 bg-red-950/40 text-red-200"
                        : p.stockQty <= p.minStockQty
                          ? "border-amber-400/40 bg-amber-950/40 text-amber-200"
                          : "border-emerald-400/40 bg-emerald-950/40 text-emerald-200"
                    }`}
                  >
                    {p.stockQty} adet
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 text-[11px] text-fog">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span>{p.rackLocation || "Konumsuz"}</span>
                    <span>{totalItemM2} m²</span>
                    {isOwner && (
                      <span className="text-white tabular-nums">
                        {formatCurrencyFromKurus(p.costKurus * p.stockQty)}
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/admin/urunler/${p.id}`}
                    className="border border-white/20 px-2.5 py-1 text-[11px] text-white hover:bg-white/10"
                  >
                    Düzenle
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Masaüstü Tablo Görünümü */}
        <div className="hidden overflow-x-auto border border-white/10 bg-[#1b2028] md:block">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="border-b border-white/10 bg-[#161a21] text-[11px] text-muted uppercase">
              <tr>
                <th className="px-4 py-3">SKU & Halı Adı</th>
                <th className="px-4 py-3">Ölçü</th>
                <th className="px-4 py-3">Dükkan Konumu</th>
                <th className="px-4 py-3 text-center">Mevcut Adet</th>
                <th className="px-4 py-3 text-right">Toplam m²</th>
                {isOwner && (
                  <th className="px-4 py-3 text-right">Stok Maliyet Tutarı</th>
                )}
                <th className="px-4 py-3 text-right">Kart</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredProducts.map((p) => {
                const totalItemM2 = (
                  ((p.widthCm * p.lengthCm) / 10_000) *
                  p.stockQty
                ).toFixed(1);
                return (
                  <tr key={p.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-2.5">
                      <p className="font-medium text-white">{p.name}</p>
                      <p className="text-[11px] text-muted">
                        {p.sku} · Barkod: {p.barcode || "-"}
                      </p>
                    </td>
                    <td className="px-4 py-2.5 text-fog tabular-nums">
                      {p.widthCm} × {p.lengthCm} cm
                    </td>
                    <td className="px-4 py-2.5 text-fog">
                      {p.rackLocation || "-"}
                    </td>
                    <td className="px-4 py-2.5 text-center tabular-nums">
                      <span
                        className={`inline-block border px-2.5 py-0.5 text-[11px] font-medium ${
                          p.stockQty === 0
                            ? "border-red-400/40 bg-red-950/40 text-red-200"
                            : p.stockQty <= p.minStockQty
                              ? "border-amber-400/40 bg-amber-950/40 text-amber-200"
                              : "border-emerald-400/40 bg-emerald-950/40 text-emerald-200"
                        }`}
                      >
                        {p.stockQty} adet (Min: {p.minStockQty})
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right text-fog tabular-nums">
                      {totalItemM2} m²
                    </td>
                    {isOwner && (
                      <td className="px-4 py-2.5 text-right text-white tabular-nums">
                        {formatCurrencyFromKurus(p.costKurus * p.stockQty)}
                      </td>
                    )}
                    <td className="px-4 py-2.5 text-right">
                      <Link
                        href={`/admin/urunler/${p.id}`}
                        className="border border-white/20 px-2.5 py-1 text-[11px] text-white hover:bg-white/10"
                      >
                        Düzenle
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Stok Hareket Geçmişi */}
      <section className="border border-white/10 bg-[#1b2028] p-4 sm:p-5">
        <h2 className="border-b border-white/10 pb-3 font-serif text-lg text-white">
          Stok Hareket Geçmişi (Son {movements.length} İşlem)
        </h2>

        {/* Mobil Hareket Kartları */}
        <div className="mt-3 space-y-2.5 md:hidden">
          {movements.map((m) => (
            <div
              key={m.id}
              className="space-y-2 border border-white/10 bg-[#151920] p-3 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-medium text-white">
                    {m.productSku} — {m.productName}
                  </p>
                  <p className="text-[11px] text-muted">
                    {formatDateTR(m.createdAt)} ·{" "}
                    {MOVEMENT_LABELS[m.movementType] ?? m.movementType}
                  </p>
                </div>
                <span
                  className={`shrink-0 font-semibold tabular-nums ${
                    m.deltaQty > 0 ? "text-emerald-300" : "text-amber-300"
                  }`}
                >
                  {m.deltaQty > 0 ? `+${m.deltaQty}` : m.deltaQty} → {m.nextQty}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2 text-[11px] text-muted">
                <span className="truncate">
                  <strong className="text-fog">{m.actorName}:</strong> {m.note}
                </span>
                <MovementRowActions
                  movementId={m.id}
                  note={m.note}
                  canReverse={
                    m.movementType !== "sale" &&
                    !m.referenceSaleId &&
                    !m.note.startsWith("[Geri alındı]") &&
                    !m.note.startsWith("Hareket geri alma")
                  }
                />
              </div>
            </div>
          ))}
        </div>

        {/* Masaüstü Hareket Tablosu */}
        <div className="mt-3 hidden overflow-x-auto md:block">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead className="border-b border-white/10 text-[11px] text-muted uppercase">
              <tr>
                <th className="py-2.5">Tarih</th>
                <th className="py-2.5">Halı</th>
                <th className="py-2.5">Tür</th>
                <th className="py-2.5 text-right">Önceki</th>
                <th className="py-2.5 text-right">Değişim</th>
                <th className="py-2.5 text-right">Sonraki</th>
                <th className="py-2.5 pl-4">Personel & Açıklama</th>
                <th className="py-2.5 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {movements.map((m) => (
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
                  <td className="py-2.5 text-right text-muted tabular-nums">
                    {m.previousQty}
                  </td>
                  <td
                    className={`py-2.5 text-right font-semibold tabular-nums ${
                      m.deltaQty > 0 ? "text-emerald-300" : "text-amber-300"
                    }`}
                  >
                    {m.deltaQty > 0 ? `+${m.deltaQty}` : m.deltaQty}
                  </td>
                  <td className="py-2.5 text-right text-white tabular-nums">
                    {m.nextQty}
                  </td>
                  <td className="py-2.5 pl-4 text-muted">
                    <span className="text-fog">{m.actorName}:</span> {m.note}
                  </td>
                  <td className="py-2.5 text-right">
                    <MovementRowActions
                      movementId={m.id}
                      note={m.note}
                      canReverse={
                        m.movementType !== "sale" &&
                        !m.referenceSaleId &&
                        !m.note.startsWith("[Geri alındı]") &&
                        !m.note.startsWith("Hareket geri alma")
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Tedarikçi CRUD */}
      <SupplierManager suppliers={suppliers} isOwner={isOwner} />
    </div>
  );
}
