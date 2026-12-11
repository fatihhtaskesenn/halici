# Teknik Mimari ve Sistem Tasarımı

Bu belge `antigravity_hali_magazasi_master_rules.md` dosyasındaki kurallara göre hazırlanmış proje teknik mimarisini özetler.

## 1. Sistemin İki Ana Bölümü

1. **Public Dijital Vitrin (`app/`):**
   - Ana sayfa, halı kataloğu, kategori/koleksiyon sayfaları, ürün detay sayfası, mağazamız/hakkımızda, iletişim ve bilgilendirme sayfaları.
   - Yalnızca vitrinde yayınlanması onaylanmış ürünleri, kamuya açık fiyatları ve mağaza bilgilerini gösterir.
   - Her ürün için URL-encode edilmiş WhatsApp bilgi/fiyat sorma bağlantısı üretir (numara `store_settings` üzerinden yönetilir).
   - SEO dostu metadata, `robots.txt` (`/admin` kapalı) ve `sitemap.xml` desteği sunar.

2. **İşletme Yönetim Paneli (`app/admin/` — Aşama 2'den itibaren):**
   - Supabase Auth ile giriş gerektirir.
   - Roller: `owner` (tam yetki) ve `staff` (yalnızca izinli ekranlar; maliyet, finansal raporlar, kullanıcı yönetimi ve ayarlar kısıtlı).
   - Ürün, kategori, fotoğraf, stok hareketi, alış, mağaza içi satış, gider ve finansal özet modüllerini içerir.

## 2. Teknoloji Yığını

| Katman | Teknoloji | Kullanım Amacı |
| --- | --- | --- |
| Çatı | Next.js (App Router) | SSR/RSC vitrin, güvenli Server Actions ve admin rotaları |
| Dil | TypeScript (`strict: true`) | Tip güvenliği (`any` kullanımından kaçınılır) |
| Arayüz | React + Tailwind CSS + Lucide Icons | Responsive, sade ve hızlı UI |
| Doğrulama | Zod | Form, API ve ortam değişkeni doğrulaması |
| Veritabanı & Auth | Supabase (PostgreSQL, Auth, Storage) | Tek veritabanı, RLS tabanlı erişim kontrolü ve ürün görselleri |
| Sürüm Kontrolü | Git | Aşamalı ve geri alınabilir geliştirme |

## 3. Klasör Yapısı

```text
├── app/                     # Next.js App Router sayfaları, layout, metadata, robots
├── components/
│   └── ui/                  # Ortak, erişilebilir UI bileşenleri
├── features/                # Alan bazlı iş mantığı ve servis modülleri
│   ├── products/            # Ürün ve kategori yönetimi
│   ├── inventory/           # Stok girişi, sayım/düzeltme, hareket geçmişi
│   ├── sales/               # Mağaza içi satış, sepet/fiş, iptal/iade
│   ├── expenses/            # Gider kayıtları ve kategorileri
│   ├── reports/             # Ciro, tahmini brüt kâr, stok maliyet değeri
│   └── settings/            # Mağaza kimliği, WhatsApp numarası, vitrin ayarları
├── lib/
│   ├── env.ts               # Zod tabanlı güvenli ortam değişkeni okuyucu
│   ├── format.ts            # TR para (kuruş bazlı), sayı ve tarih biçimlendirme
│   ├── utils.ts             # Ortak yardımcılar (cn)
│   └── supabase/            # Tarayıcı, sunucu ve middleware Supabase istemcileri
├── types/
│   ├── common.ts            # Para birimi, kuruş, rol ve stok etiketi tipleri
│   └── database.ts          # Supabase şema tipleri (Aşama 2'de güncellenecek)
├── supabase/
│   ├── migrations/          # SQL migration dosyaları
│   └── README.md            # Migration ve RLS kuralları
└── docs/
    └── architecture.md      # Bu mimari doküman
```

## 4. Veri ve Finans İlkeleri

- **Para Birimi ve Kuruş Hassasiyeti:** Varsayılan para birimi `TRY (₺)`'dir. Kayan nokta hatalarını önlemek için veritabanında ve JavaScript hesaplamalarında tutarlar tam sayı **kuruş** (`integer` / `bigint`) olarak tutulur (`1.250,00 ₺ = 125000`).
- **Stok Modeli:** İlk sürümde ürün bazında adet stok takibi yapılır. Her stok değişimi silinmeyen bir `inventory_movements` kaydı üretir.
- **Satış Snapshot'ı:** `sale_items` tablosu ürünün satış anındaki adını, kodunu, maliyetini ve satış fiyatını kopyalayarak saklar; ürün sonradan değişse bile geçmiş raporlar bozulmaz.
- **Muhasebe Sınırı:** Finans modülü mağaza içi satış, kasa, gider ve kayıtlı maliyetlere göre tahmini kâr takibi içindir; resmî muhasebe veya e-Fatura/e-Arşiv sistemi değildir.

## 5. Planlanan Veritabanı Tabloları (Aşama 2)

- `profiles` (Auth kullanıcıları ve rolleri: `owner`, `staff`)
- `store_settings` (Mağaza adı, iletişim, WhatsApp numarası, vitrin stok gösterim ayarı)
- `categories`
- `products` ve `product_images`
- `inventory_movements`
- `suppliers`, `purchases`, `purchase_items`
- `sales`, `sale_items`, `returns`
- `expenses`
- `audit_logs`
