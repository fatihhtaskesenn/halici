import Link from "next/link";
import { Plus } from "lucide-react";
import { CategoryCrudPanel } from "@/components/admin/category-crud-panel";
import { ProductRowActions } from "@/components/admin/product-row-actions";
import { requireAdminUser } from "@/features/auth/session";
import {
  getAdminCategories,
  getAdminProducts,
} from "@/features/products/admin-queries";
import { formatCurrencyFromKurus } from "@/lib/format";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const [user, products, categories, params] = await Promise.all([
    requireAdminUser(),
    getAdminProducts({ includeArchived: true }),
    getAdminCategories(),
    searchParams,
  ]);

  const isOwner = user.role === "owner";
  const q =
    typeof params.q === "string" ? params.q.trim().toLocaleLowerCase("tr-TR") : "";
  const kat = typeof params.kategori === "string" ? params.kategori : "";
  const showArchived = params.arsiv === "1";

  const filtered = products.filter((p) => {
    if (!showArchived && p.isArchived) return false;
    if (showArchived && !p.isArchived) return false;
    if (kat && p.categorySlug !== kat) return false;
    if (q) {
      return [
        p.name,
        p.sku,
        p.barcode,
        p.color,
        p.rackLocation,
        p.supplierName,
      ].some((f) => f.toLocaleLowerCase("tr-TR").includes(q));
    }
    return true;
  });

  const catMap = new Map(categories.map((c) => [c.slug, c.name]));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium tracking-[0.2em] text-brand-500 uppercase">
            Ürün & Koleksiyon Yönetimi
          </p>
          <h1 className="mt-1 font-serif text-3xl text-white">
            Halı Kataloğu ({filtered.length})
          </h1>
          <p className="mt-1 text-xs text-fog">
            Halı ölçüleri, m², hav yüksekliği, askı konumu, alış/satış fiyatları
            ve kategori yönetimi.
          </p>
        </div>

        <Link
          href="/admin/urunler/yeni"
          className="inline-flex items-center gap-2 bg-brand-600 px-5 py-2.5 text-xs font-semibold tracking-wider text-white uppercase hover:bg-brand-700"
        >
          <Plus aria-hidden className="size-4" />
          Yeni Halı Ekle
        </Link>
      </div>

      {/* Arama ve Filtre */}
      <form
        method="get"
        action="/admin/urunler"
        className="grid gap-3 border border-white/10 bg-[#1b2028] p-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="SKU, barkod, halı adı veya askı no ara..."
          className="border border-white/20 bg-[#14181f] px-3 py-2 text-xs text-white placeholder:text-muted focus:border-brand-500 focus:outline-none lg:col-span-2"
        />
        <select
          name="kategori"
          defaultValue={kat}
          className="border border-white/20 bg-[#14181f] px-3 py-2 text-xs text-white"
        >
          <option value="">Tüm Kategoriler</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          name="arsiv"
          defaultValue={showArchived ? "1" : "0"}
          className="border border-white/20 bg-[#14181f] px-3 py-2 text-xs text-white"
        >
          <option value="0">Aktif Halılar</option>
          <option value="1">Arşivlenenler</option>
        </select>
        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 bg-white/10 px-4 py-2 text-xs font-medium text-white hover:bg-white/20"
          >
            Filtrele
          </button>
          <Link
            href="/admin/urunler"
            className="border border-white/15 px-3 py-2 text-xs text-fog hover:text-white"
          >
            Sıfırla
          </Link>
        </div>
      </form>

      {/* Mobil Ürün Kartları (Kaydırmasız) */}
      <div className="space-y-2.5 md:hidden">
        {filtered.map((p) => {
          const area = ((p.widthCm * p.lengthCm) / 10_000).toFixed(2);
          const img = p.images[0];
          const activePrice =
            p.salePriceKurus !== undefined && p.salePriceKurus < p.priceKurus
              ? p.salePriceKurus
              : p.priceKurus;
          return (
            <div
              key={p.id}
              className="space-y-2.5 border border-white/10 bg-[#1b2028] p-3.5 text-xs"
            >
              <div className="flex items-start gap-3">
                {img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={img}
                    alt={p.name}
                    loading="lazy"
                    decoding="async"
                    className="h-14 w-11 shrink-0 border border-white/10 object-cover"
                  />
                ) : (
                  <span className="flex h-14 w-11 shrink-0 items-center justify-center border border-white/10 bg-white/5 text-[9px] text-muted">
                    Yok
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/admin/urunler/${p.id}`}
                      className="font-medium leading-snug text-white hover:text-brand-500"
                    >
                      {p.name}
                    </Link>
                    <span
                      className={`shrink-0 border px-1.5 py-0.5 text-[10px] tabular-nums ${
                        p.stockQty === 0
                          ? "border-red-400/35 bg-red-950/35 text-red-200"
                          : p.stockQty <= p.minStockQty
                            ? "border-amber-400/35 bg-amber-950/35 text-amber-200"
                            : "border-emerald-400/35 bg-emerald-950/35 text-emerald-200"
                      }`}
                    >
                      {p.stockQty} ad.
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-muted">
                    {p.sku} · {p.widthCm}×{p.lengthCm} cm ({area} m²)
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-semibold text-white tabular-nums">
                      {formatCurrencyFromKurus(activePrice)}
                    </span>
                    <span className="text-[11px] text-fog">
                      {p.rackLocation || "Konumsuz"}
                    </span>
                    <span
                      className={`text-[10px] ${
                        p.isPublished ? "text-emerald-300" : "text-muted"
                      }`}
                    >
                      {p.isPublished ? "Vitrinde" : "Gizli"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10 pt-2">
                <ProductRowActions
                  productId={p.id}
                  sku={p.sku}
                  priceKurus={p.priceKurus}
                  stockQty={p.stockQty}
                  rackLocation={p.rackLocation}
                  isArchived={p.isArchived}
                  isOwner={isOwner}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Masaüstü Ürün Listesi */}
      <div className="hidden overflow-x-auto border border-white/10 bg-[#1b2028] md:block">
        <table className="w-full min-w-[880px] text-left text-xs">
          <thead className="border-b border-white/10 bg-[#161a21] text-[11px] text-muted uppercase">
            <tr>
              <th className="px-4 py-3">Halı & SKU</th>
              <th className="px-4 py-3">Ölçü & Dokuma</th>
              <th className="px-4 py-3">Askı / Konum</th>
              {isOwner && <th className="px-4 py-3 text-right">Alış Maliyeti</th>}
              <th className="px-4 py-3 text-right">Satış Fiyatı</th>
              <th className="px-4 py-3 text-center">Stok</th>
              <th className="px-4 py-3 text-center">Vitrin</th>
              <th className="px-4 py-3 text-right">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {filtered.map((p) => {
              const area = ((p.widthCm * p.lengthCm) / 10_000).toFixed(2);
              const img = p.images[0];
              return (
                <tr key={p.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={img}
                          alt={p.name}
                          className="h-12 w-9 shrink-0 border border-white/10 object-cover"
                        />
                      ) : (
                        <span className="flex h-12 w-9 shrink-0 items-center justify-center border border-white/10 bg-white/5 text-[9px] text-muted">
                          Yok
                        </span>
                      )}
                      <div>
                        <Link
                          href={`/admin/urunler/${p.id}`}
                          className="font-medium text-white hover:text-brand-500"
                        >
                          {p.name}
                        </Link>
                        <p className="text-[11px] text-muted">
                          {p.sku} · {catMap.get(p.categorySlug) ?? p.categorySlug}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3 text-fog tabular-nums">
                    <span className="block text-white">
                      {p.widthCm} × {p.lengthCm} cm ({area} m²)
                    </span>
                    <span className="text-[11px] text-muted">
                      {p.material} · Hav: {p.pileHeightMm} mm · {p.color}
                    </span>
                  </td>

                  <td className="px-4 py-3 text-fog">
                    <span className="block">{p.rackLocation || "-"}</span>
                    <span className="text-[11px] text-muted">
                      {p.supplierName || ""}
                    </span>
                  </td>

                  {isOwner && (
                    <td className="px-4 py-3 text-right text-muted tabular-nums">
                      {formatCurrencyFromKurus(p.costKurus)}
                    </td>
                  )}

                  <td className="px-4 py-3 text-right tabular-nums">
                    {p.salePriceKurus !== undefined &&
                    p.salePriceKurus < p.priceKurus ? (
                      <>
                        <span className="block font-semibold text-brand-500">
                          {formatCurrencyFromKurus(p.salePriceKurus)}
                        </span>
                        <span className="text-[11px] text-muted line-through">
                          {formatCurrencyFromKurus(p.priceKurus)}
                        </span>
                      </>
                    ) : (
                      <span className="font-medium text-white">
                        {formatCurrencyFromKurus(p.priceKurus)}
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3 text-center tabular-nums">
                    <span
                      className={`inline-block border px-2 py-0.5 text-[11px] ${
                        p.stockQty === 0
                          ? "border-red-400/35 bg-red-950/35 text-red-200"
                          : p.stockQty <= p.minStockQty
                            ? "border-amber-400/35 bg-amber-950/35 text-amber-200"
                            : "border-emerald-400/35 bg-emerald-950/35 text-emerald-200"
                      }`}
                    >
                      {p.stockQty} adet
                    </span>
                  </td>

                  <td className="px-4 py-3 text-center">
                    <span
                      className={`text-[11px] ${
                        p.isPublished ? "text-emerald-300" : "text-muted"
                      }`}
                    >
                      {p.isPublished ? "Yayında" : "Gizli"}
                    </span>
                  </td>

                  <td className="px-4 py-3 text-right">
                    <ProductRowActions
                      productId={p.id}
                      sku={p.sku}
                      priceKurus={p.priceKurus}
                      stockQty={p.stockQty}
                      rackLocation={p.rackLocation}
                      isArchived={p.isArchived}
                      isOwner={isOwner}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Kategori CRUD Yönetimi */}
      <CategoryCrudPanel
        categories={categories.map((c) => ({
          ...c,
          productCount: products.filter((p) => p.categorySlug === c.slug)
            .length,
        }))}
        isOwner={isOwner}
      />
    </div>
  );
}
