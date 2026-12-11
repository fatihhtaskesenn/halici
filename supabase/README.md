# Supabase Veritabanı ve Migration Yönetimi

Bu klasör PostgreSQL şema değişikliklerini (migration), seed dosyalarını ve Supabase yapılandırmasını barındırır.

## Temel Kurallar

1. **Migration Zorunluluğu:** Tüm tablo, indeks, fonksiyon (RPC) ve Row Level Security (RLS) değişiklikleri `supabase/migrations/` altında tarih/sıra numaralı SQL dosyaları olarak tutulur. Canlı veritabanında kontrolsüz manuel değişiklik yapılmaz.
2. **Güvenlik (RLS):** Tüm iş tablolarında Row Level Security (RLS) etkinleştirilecektir. Public vitrin yalnızca yayında olan ürün ve mağaza ayarlarını okuyabilecek; maliyet, stok hareketi, satış, gider ve rapor tablolarına yalnızca yetkili roller erişebilecektir.
3. **Veri Tutarlılığı:** Satış tamamlama, iptal/iade ve stok düşümü gibi kritik işlemler atomik veritabanı fonksiyonları (RPC / transaction) ile uygulanacaktır.
4. **Gizli Anahtarlar:** `SUPABASE_SERVICE_ROLE_KEY` yalnızca sunucu tarafında (gerekirse) kullanılır; tarayıcıya gönderilmez ve kaynak koda yazılmaz.

## Planlanan Aşama

Veritabanı migration'ları, RLS politikaları ve rol tabanlı yetkilendirme **Aşama 2** kapsamında oluşturulacaktır.
