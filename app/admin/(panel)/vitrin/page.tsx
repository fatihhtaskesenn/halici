import Link from "next/link";
import { ExternalLink, Eye, EyeOff, MessageCircle, Star } from "lucide-react";
import { toggleProductVitrinFieldAction } from "@/features/products/admin-actions";
import {
  getAdminCategories,
  getAdminProducts,
} from "@/features/products/admin-queries";
import { getDynamicStoreSettings } from "@/features/settings/queries";
import { formatCurrencyFromKurus } from "@/lib/format";
import { normalizeWhatsAppNumber } from "@/lib/whatsapp";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminVitrinPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const [products, categories, settings, params] = await Promise.all([
    getAdminProducts(),
    getAdminCategories(),
    getDynamicStoreSettings(),
    searchParams,
  ]);

  const filter = typeof params.filtre === "string" ? params.filtre : "tumu";
  const q =
    typeof params.q === "string" ? params.q.trim().toLocaleLowerCase("tr-TR") : "";

  const whatsappActive = Boolean(
    normalizeWhatsAppNumber(settings.whatsappNumber)
  );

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

  const catMap = new Map(categories.map((c) => [c.slug, c.name]));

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
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium tracking-[0.2em] text-brand-500 uppercase">
            Dijital Mağaza & E-Ticaret Vitrin
          </p>
          <h1 className="mt-1 font-serif text-3xl text-white">
            Vitrin ve Yayın Yönetimi
          </h1>
          <p className="mt-1 text-xs text-fog">
            Müşterilerin web sitesinde gördüğü halıları, vitrin fiyatlarını, ana
            sayfa seçkisini ve WhatsApp sipariş hattını yönetin.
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

      {/* WhatsApp Hattı Durum Bandı */}
      <div
        className={`flex flex-col justify-between gap-3 border p-4 text-xs sm:flex-row sm:items-center ${
          whatsappActive
            ? "border-emerald-400/30 bg-emerald-950/25 text-emerald-200"
            : "border-amber-400/35 bg-amber-950/30 text-amber-200"
        }`}
      >
        <div className="flex items-center gap-2.5">
          <MessageCircle aria-hidden className="size-4 shrink-0" />
          <span>
            {whatsappActive ? (
              <>
                <strong>WhatsApp Müşteri Hattı Aktif:</strong> Ürün
                sayfalarındaki fiyat sorma butonu{" "}
                <code className="font-mono">{settings.whatsappNumber}</code>{" "}
                numarasına yönlendiriyor.
              </>
            ) : (
              <>
                <strong>WhatsApp Numarası Henüz Örnek/Geçersiz:</strong> Ürün
                sayfalarında WhatsApp butonu yerine bilgilendirme uyarısı
                gösteriliyor. Gerçek numara girdiğinizde otomatik aktif olur.
              </>
            )}
          </span>
        </div>
        <Link
          href="/admin/ayarlar"
          className="shrink-0 underline hover:text-white"
        >
          Numarayı Ayarla →
        </Link>
      </div>

      {/* Filtre Sekmeleri ve Arama */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => (
            <Link
              key={t.id}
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

      {/* Vitrin Ürün Tablosu */}
      <div className="overflow-x-auto border border-white/10 bg-[#1b2028]">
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
                p.salePriceKurus !== undefined && p.salePriceKurus < p.priceKurus;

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
    </div>
  );
}
