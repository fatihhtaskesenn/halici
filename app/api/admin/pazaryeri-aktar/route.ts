import { NextResponse, type NextRequest } from "next/server";
import { getCurrentAdminUser } from "@/features/auth/session";
import { calculateMarketplaceOffer } from "@/features/marketplaces/pricing";
import { readLocalDb } from "@/lib/local-db";

function escapeCsv(val: string | number): string {
  const s = String(val);
  if (/[";\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * Seçilen pazaryerinin (Trendyol, Hepsiburada, N11 vb.) komisyon, rulo kargo payı
 * ve dükkan kritik stok tamponu kurallarına göre hazırlanmış Excel/CSV ürün aktarım dosyasını üretir.
 */
export async function GET(request: NextRequest) {
  const user = await getCurrentAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 401 });
  }

  const platform = request.nextUrl.searchParams.get("platform") ?? "trendyol";
  const db = readLocalDb();
  const mp = db.marketplaces.find((m) => m.platform === platform);

  if (!mp) {
    return NextResponse.json({ error: "Pazaryeri bulunamadı" }, { status: 404 });
  }

  const catMap = new Map(db.categories.map((c) => [c.slug, c.name]));

  const headers = [
    "Pazaryeri",
    "Pazaryeri Stok Kodu",
    "Mağaza SKU",
    "Barkod",
    "Ürün Adı",
    "Kategori",
    "En (cm)",
    "Boy (cm)",
    "Alan (m2)",
    "Hav Yüksekliği (mm)",
    "İplik / Materyal",
    "Renk",
    "Desen",
    "Vitrin Fiyatı (TL)",
    "Pazaryeri Satış Fiyatı (TL)",
    "Dükkan Stoku",
    "Pazaryerine Gönderilen Stok",
    "Hazırlık Süresi (Gün)",
    "Kargo Şablonu",
  ];

  const rows = db.products
    .filter((p) => !p.isArchived)
    .map((p) => {
      const offer = calculateMarketplaceOffer(p, mp);
      const area = ((p.widthCm * p.lengthCm) / 10_000).toFixed(2);
      return [
        mp.displayName,
        offer.marketplaceSku,
        p.sku,
        p.barcode,
        `${p.name} ${p.widthCm}x${p.lengthCm} cm`,
        catMap.get(p.categorySlug) ?? p.categorySlug,
        p.widthCm,
        p.lengthCm,
        area,
        p.pileHeightMm,
        p.material,
        p.color,
        p.pattern,
        (offer.baseVitrinKurus / 100).toFixed(2),
        (offer.marketplacePriceKurus / 100).toFixed(2),
        p.stockQty,
        offer.sendableStockQty,
        mp.prepTimeDays,
        mp.shippingTemplate,
      ]
        .map(escapeCsv)
        .join(";");
    });

  // Türkçe Excel uyumu için UTF-8 BOM + noktalı virgül ayırıcı
  const csvContent = `\uFEFF${headers.join(";")}\r\n${rows.join("\r\n")}`;
  const filename = `halici-${mp.platform}-katalog-${new Date().toISOString().slice(0, 10)}.csv`;

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
