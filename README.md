# Halı Mağazası — Dijital Vitrin ve İşletme Yönetim Sistemi

Tek bir halı mağazası için geliştirilen iki bölümlü web uygulamasıdır:

1. **Müşteriye Açık Dijital Vitrin:** Halı kataloğu, filtreleme, ürün detayları, mağaza tanıtımı ve WhatsApp üzerinden ürün/fiyat sorma akışı.
2. **İşletme Yönetim Paneli:** Ürün, fotoğraf, fiyat, stok hareketi, alış, mağaza içi satış, gider ve ciro/kâr takibi (rol tabanlı yetkilendirme ile).

Her iki bölüm aynı Supabase (PostgreSQL) veritabanı üzerinde çalışır.

## Gereksinimler

- **Node.js** 20+ (mevcut ortam: v24.11.0)
- **npm** 10+ (mevcut ortam: 11.6.1)
- **Git** (mevcut ortam: 2.56.1)
- **Supabase Projesi** (Aşama 2 ve sonrası için)

## Kurulum

1. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```

2. Ortam değişkenleri dosyasını oluşturun:
   ```bash
   cp .env.example .env.local
   ```
   (Windows PowerShell için: `Copy-Item .env.example .env.local`)

3. `.env.local` dosyasını açarak kendi Supabase proje bilgilerinizi girin:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (yerelde `http://localhost:3000`)

   > **Güvenlik Notu:** `.env.local` dosyası `.gitignore` içindedir ve kesinlikle Git'e eklenmez. `SUPABASE_SERVICE_ROLE_KEY` hiçbir zaman tarayıcı tarafına (`NEXT_PUBLIC_`) açılmaz.

4. Geliştirme sunucusunu başlatın:
   ```bash
   npm run dev
   ```
   Uygulama varsayılan olarak `http://localhost:3000` adresinde açılır.

## Komutlar

| Komut | Açıklama |
| --- | --- |
| `npm run dev` | Geliştirme sunucusunu başlatır |
| `npm run typecheck` | TypeScript tip kontrolünü çalıştırır (`tsc --noEmit`) |
| `npm run lint` | ESLint kod kalitesi kontrolünü çalıştırır |
| `npm run build` | Production build oluşturur |
| `npm run start` | Production build'i çalıştırır |

## Proje Dokümantasyonu

- [Ana Kurallar ve Gereksinimler](./antigravity_hali_magazasi_master_rules.md)
- [Teknik Mimari](./docs/architecture.md)
- [Supabase ve Migration Notları](./supabase/README.md)

## Geliştirme Durumu

- [x] **Aşama 0:** Analiz, ortam kontrolü, Next.js + TypeScript + Tailwind + Supabase temel altyapısı
- [ ] **Aşama 1:** Tasarım sistemi ve public vitrin
- [ ] **Aşama 2:** Supabase migration'ları, kimlik doğrulama, RLS ve admin temel yapısı
- [ ] **Aşama 3:** Ürün ve fotoğraf yönetimi
- [ ] **Aşama 4:** Stok ve alış kayıtları
- [ ] **Aşama 5:** Satış ve kasa
- [ ] **Aşama 6:** Gider ve raporlama
- [ ] **Aşama 7:** Son kontrol ve yayın
