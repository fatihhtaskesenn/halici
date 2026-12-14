import Link from "next/link";
import { ExternalLink, Eye, EyeOff, Star } from "lucide-react";
import {
  MarketplaceHub,
  type MarketplacePreviewProduct,
} from "@/components/admin/marketplace-hub";
import { requireAdminUser } from "@/features/auth/session";
import { getSanitizedMarketplaces } from "@/features/marketplaces/actions";
import { toggleProductVitrinFieldAction } from "@/features/products/admin-actions";
import {
  getAdminCategories,
  getAdminProducts,
} from "@/features/products/admin-queries";
import { formatCurrencyFromKurus } from "@/lib/format";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminVitrinPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const [user, products, categories, marketplaces, params] = await Promise.all([
    requireAdminUser(),
    getAdminProducts(),
    getAdminCategories(),
    getSanitizedMarketplaces(),
    searchParams,
  ]);

  const isOwner = user.role === "owner";
  const filter = typeof params.filtre === "string" ? params.filtre : "tumu";
  const q =
    typeof params.q === "string"
      ? params.q.trim().toLocaleLowerCase("tr-TR")
      : "";

  const catMap = new Map(categories.map((c) => [c.slug, c.name]));

  const previewProducts: MarketplacePreviewProduct[] = products.map((p) => ({
    id: p.id,
    sku: p.sku,
    name: p.name,
    categoryName: catMap.get(p.categorySlug) ?? p.categorySlug,
    widthCm: p.widthCm,
    lengthCm: p.lengthCm,
    color: p.color,
    priceKurus: p.priceKurus,
    salePriceKurus: p.salePriceKurus,
    costKurus: isOwner ? p.costKurus : undefined,
    stockQty: p.stockQty,
    isPublished: p.isPublished,
    image: p.images[0],
  }));

  const filtered = products.filter((p) => {
    if (filter === "yayinda" && !p.isPublished) return false;
    if (filter === "gizli" && p.isPublished) return false;
    if (filter === "onecikan" && !p.isFeatured) return false;
    if (
      filter === "kampanya" &&
      !(p.salePriceKurus !== undefined && p.salePriceKurus < p.priceKurus)
    ) {
      return false;
    }
    if (q) {
      return [p.name, p.sku, p.color, p.pattern].some((f) =>
        f.toLocaleLowerCase("tr-TR").includes(q)
      );
    }
    return true;
  });

  const publishedCount = products.filter((p) => p.isPublished).length;
  const hiddenCount = products.filter((p) => !p.isPublished).length;
  const featuredCount = products.filter((p) => p.isFeatured).length;
  const campaignCount = products.filter(
    (p) => p.salePriceKurus !== undefined && p.salePriceKurus < p.priceKurus
  ).length;

  const tabs = [
    { id: "tumu", label: `Tümü (${products.length})` },
    { id: "yayinda", label: `Vitrinde Yayında (${publishedCount})` },
    { id: "gizli", label: `Vitrinde Gizli (${hiddenCount})` },
    { id: "onecikan", label: `Ana Sayfa Seçkisi (${featuredCount})` },
    { id: "kampanya", label: `İndirimli (${campaignCount})` },
  ];

  return (
    <div className="space-y-8">
      {/* Üst Başlık */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium tracking-[0.2em] text-brand-500 uppercase">
            Çok Kanallı E-Ticaret & Pazaryeri Yönetimi
          </p>
          <h1 className="mt-1 font-serif text-3xl text-white">
            E-Ticaret, Pazaryerleri ve Vitrin
          </h1>
          <p className="mt-1 text-xs text-fog">
            Trendyol, Hepsiburada, N11 ve diğer pazaryeri hesaplarınızı
            bağlayın; komisyonlu kanal fiyatlarını ve web vitrin yayınlarını tek
            ekrandan yönetin.
          </p>
        </div>

        <Link
          href="/urunler"
          target="_blank"
          className="inline-flex items-center gap-2 border border-white/20 bg-white/[0.05] px-4 py-2.5 text-xs font-medium tracking-wider text-white uppercase hover:bg-white/10"
        >
          Canlı Vitrini Görüntüle
          <ExternalLink aria-hidden className="size-3.5 text-brand-500" />
        </Link>
      </div>

      {/* Pazaryeri Hesap Bağlama & Özelleştirme Merkezi */}
      <MarketplaceHub
        marketplaces={marketplaces}
        products={previewProducts}
        isOwner={isOwner}
      />

      {/* Web Vitrini Ürün Yayını */}
      <section className="space-y-4 pt-2">
        <div className="border-b border-white/10 pb-3">
          <h2 className="font-serif text-xl text-white">
            Web Mağaza Vitrini Ürün Yayını
          </h2>
          <p className="mt-0.5 text-xs text-fog">
            Kendi web sitenizde müşterilere gösterilen halıları, vitrin
            fiyatlarını ve ana sayfa seçkisini yönetin.
          </p>
        </div>

        {/* Filtre Sekmeleri ve Arama */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-1.5">
            {tabs.map((t) => (
              <Link
                key={t.id}
                prefetch
                href={`/admin/vitrin?filtre=${t.id}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
                className={`border px-3 py-1.5 text-xs transition-colors ${
                  filter === t.id
                    ? "border-brand-500 bg-brand-700/30 font-medium text-white"
                    : "border-white/15 bg-[#1b2028] text-fog hover:text-white"
                }`}
              >
                {t.label}
              </Link>
            ))}
          </div>

          <form method="get" action="/admin/vitrin" className="flex gap-2">
            <input type="hidden" name="filtre" value={filter} />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="SKU veya halı ara..."
              className="w-full border border-white/20 bg-[#14181f] px-3 py-1.5 text-xs text-white placeholder:text-muted focus:border-brand-500 focus:outline-none sm:w-56"
            />
            <button
              type="submit"
              className="border border-white/20 bg-white/[0.06] px-3 py-1.5 text-xs text-white hover:bg-white/12"
            >
              Ara
            </button>
          </form>
        </div>

        {/* Mobil Vitrin Kartları (Kaydırmasız) */}
        <div className="space-y-2.5 md:hidden">
          {filtered.map((p) => {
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
                    <p className="font-medium leading-snug text-white">
                      {p.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      {p.sku} · {p.widthCm}×{p.lengthCm} cm ·{" "}
                      {catMap.get(p.categorySlug) ?? p.categorySlug}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <span className="font-semibold text-white tabular-nums">
                        {formatCurrencyFromKurus(activePrice)}
                      </span>
                      <span className="text-[11px] text-fog">
                        Stok: {p.stockQty} adet
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2">
                  <div className="flex items-center gap-1.5">
                    <form action={toggleProductVitrinFieldAction}>
                      <input type="hidden" name="productId" value={p.id} />
                      <input type="hidden" name="field" value="isPublished" />
                      <button
                        type="submit"
                        className={`inline-flex items-center gap-1 border px-2 py-1 text-[11px] font-medium ${
                          p.isPublished
                            ? "border-emerald-400/40 bg-emerald-950/40 text-emerald-200"
                            : "border-white/15 bg-white/[0.03] text-muted"
                        }`}
                      >
                        {p.isPublished ? (
                          <>
                            <Eye aria-hidden className="size-3" /> Yayında
                          </>
                        ) : (
                          <>
                            <EyeOff aria-hidden className="size-3" /> Gizli
                          </>
                        )}
                      </button>
                    </form>
                    <form action={toggleProductVitrinFieldAction}>
                      <input type="hidden" name="productId" value={p.id} />
                      <input type="hidden" name="field" value="isFeatured" />
                      <button
                        type="submit"
                        className={`inline-flex items-center gap-1 border px-2 py-1 text-[11px] ${
                          p.isFeatured
                            ? "border-brand-500 bg-brand-700/30 font-medium text-brand-100"
                            : "border-white/15 bg-white/[0.02] text-muted"
                        }`}
                      >
                        <Star aria-hidden className="size-3" />
                        {p.isFeatured ? "Seçki" : "Standart"}
                      </button>
                    </form>
                  </div>
                  <Link
                    href={`/admin/urunler/${p.id}`}
                    className="border border-white/20 px-2.5 py-1 text-[11px] text-white"
                  >
                    Düzenle
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Masaüstü Vitrin Ürün Tablosu */}
        <div className="hidden overflow-x-auto border border-white/10 bg-[#1b2028] md:block">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="border-b border-white/10 bg-[#161a21] text-[11px] text-muted uppercase">
              <tr>
                <th className="px-4 py-3">Halı</th>
                <th className="px-4 py-3">Kategori & Ölçü</th>
                <th className="px-4 py-3 text-right">Vitrin Fiyatı</th>
                <th className="px-4 py-3 text-center">Dükkan Stoku</th>
                <th className="px-4 py-3 text-center">Vitrin Yayını</th>
                <th className="px-4 py-3 text-center">Ana Sayfa Seçkisi</th>
                <th className="px-4 py-3 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filtered.map((p) => {
                const img = p.images[0];
                const hasSale =
                  p.salePriceKurus !== undefined &&
                  p.salePriceKurus < p.priceKurus;

                return (
                  <tr key={p.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {img ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={img}
                            alt={p.name}
                            loading="lazy"
                            decoding="async"
                            className="h-12 w-9 shrink-0 border border-white/10 object-cover"
                          />
                        ) : (
                          <span className="flex h-12 w-9 shrink-0 items-center justify-center border border-white/10 bg-white/5 text-[9px] text-muted">
                            Yok
                          </span>
                        )}
                        <div>
                          <p className="font-medium text-white">{p.name}</p>
                          <p className="text-[11px] text-muted">{p.sku}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3 text-fog">
                      <span className="block">
                        {catMap.get(p.categorySlug) ?? p.categorySlug}
                      </span>
                      <span className="text-[11px] text-muted">
                        {p.widthCm} × {p.lengthCm} cm · {p.color}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-right tabular-nums">
                      {hasSale ? (
                        <>
                          <span className="block font-semibold text-brand-500">
                            {formatCurrencyFromKurus(p.salePriceKurus!)}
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
                      <form action={toggleProductVitrinFieldAction}>
                        <input type="hidden" name="productId" value={p.id} />
                        <input type="hidden" name="field" value="isPublished" />
                        <button
                          type="submit"
                          className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                            p.isPublished
                              ? "border-emerald-400/40 bg-emerald-950/40 text-emerald-200 hover:bg-emerald-950/70"
                              : "border-white/15 bg-white/[0.03] text-muted hover:text-white"
                          }`}
                        >
                          {p.isPublished ? (
                            <>
                              <Eye aria-hidden className="size-3.5" /> Yayında
                            </>
                          ) : (
                            <>
                              <EyeOff aria-hidden className="size-3.5" /> Gizli
                            </>
                          )}
                        </button>
                      </form>
                    </td>

                    <td className="px-4 py-3 text-center">
                      <form action={toggleProductVitrinFieldAction}>
                        <input type="hidden" name="productId" value={p.id} />
                        <input type="hidden" name="field" value="isFeatured" />
                        <button
                          type="submit"
                          className={`inline-flex items-center gap-1 border px-2.5 py-1 text-[11px] transition-colors ${
                            p.isFeatured
                              ? "border-brand-500 bg-brand-700/30 font-medium text-brand-100"
                              : "border-white/15 bg-white/[0.02] text-muted hover:text-white"
                          }`}
                        >
                          <Star aria-hidden className="size-3" />
                          {p.isFeatured ? "Öne Çıkan" : "Standart"}
                        </button>
                      </form>
                    </td>

                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/admin/urunler/${p.id}`}
                          className="border border-white/20 px-2.5 py-1 text-[11px] text-white hover:bg-white/10"
                        >
                          Düzenle
                        </Link>
                        {p.isPublished && (
                          <Link
                            href={`/urunler/${p.slug}`}
                            target="_blank"
                            aria-label="Sitede gör"
                            className="border border-white/15 p-1 text-fog hover:text-white"
                          >
                            <ExternalLink aria-hidden className="size-3.5" />
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <p className="p-8 text-center text-xs text-muted">
              Seçilen filtreye uygun halı bulunamadı.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
