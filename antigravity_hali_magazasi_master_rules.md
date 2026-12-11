# ANTIGRAVITY MASTER RULES — HALI MAĞAZASI VİTRİN, STOK VE İŞLETME YÖNETİM SİSTEMİ

Bu dosya projenin ana çalışma kurallarıdır. Antigravity, proje boyunca bu belgeyi referans almalı ve aşağıdaki kurallara uymalıdır.

## 1. Projenin amacı

Tek bir halı mağazası için iki taraflı bir web uygulaması geliştirilecek:

1. **Müşteriye açık web sitesi (dijital vitrin):**
   - Mağazayı, marka kimliğini, iletişim bilgilerini ve fiziksel mağazayı tanıtır.
   - Halı ürünlerini kaliteli fotoğraflar, ürün bilgileri ve fiyatlarıyla sergiler.
   - Kategori, ölçü, renk, desen, marka/model ve fiyat gibi alanlarla ürün keşfini kolaylaştırır.
   - Her ürün için WhatsApp üzerinden fiyat/ürün bilgisi sorma bağlantısı sunar.
   - Mağaza sahibi, vitrinde hangi ürünlerin gösterileceğini yönetim panelinden belirler.
   - İleride online ödeme veya kargo özelliği eklenebilir; ancak ilk sürümde temel hedef ürün tanıtımı ve WhatsApp üzerinden iletişimdir. Kullanıcı açıkça istemedikçe ödeme/kargo sistemi ekleme.

2. **Giriş gerektiren mağaza yönetim paneli:**
   - Ürün, fiyat, stok, alış/satış, gider ve satış kayıtlarını yönetir.
   - Mağazanın ciro, kâr tahmini, stok değeri ve temel işletme raporlarını gösterir.
   - Yetkili kullanıcıların verileri güvenli biçimde yönetmesini sağlar.
   - Yönetim paneli ve özel veriler herkese açık sayfalardan kesin olarak ayrılır.

Bu uygulama yalnızca tanıtım sitesi veya yalnızca stok tablosu değildir. Vitrin ve işletme yönetimi aynı veritabanı üzerinde çalışan, birbirine bağlı iki modüldür.

## 2. Çalışma şekli ve proje güvenliği

- Kod yazmaya başlamadan önce mevcut klasör, dosyalar, kurulu araçlar, paketler ve proje yapısını incele.
- Proje boşsa aşağıdaki mimariyi kur. Projede mevcut dosyalar varsa önce analiz et; çalışan yapıyı sebepsiz yere silme veya baştan yazma.
- Her aşamaya başlamadan önce ne yapacağını, hangi dosya ve modülleri etkileyeceğini kısa şekilde açıkla.
- Büyük ve geri dönüşü zor kararları (veritabanı değişimi, veri silme, ücretli servis, güvenlik mimarisi gibi) kullanıcıya danışmadan uygulama.
- Küçük teknik kararları makul standartlara göre kendin ver ve ilerle; her ayrıntıda kullanıcıyı soru yağmuruna tutma.
- Çalışan özellikleri koru. Bir modül üzerinde çalışırken diğer modülleri bozma.
- Gerçek mağaza verilerini silme, üzerine yazma veya test verileriyle karıştırma.
- Gizli anahtarları, şifreleri ve erişim tokenlarını kaynak koda yazma. `.env` dosyalarını Git'e ekleme; `.env.example` oluştur.
- Veritabanı değişikliklerini migration ile yap. Canlı veritabanında kontrolsüz değişiklik veya toplu silme yapma.
- Her aşama sonunda testleri çalıştır, sonucu ve bilinen eksikleri raporla.
- Çalışan bir aşamayı Git commit'i veya uygun yedekle koru. Git mevcut değilse kurulumunu kontrol et ve proje için Git kullan.
- Hataları gizlemek için `any`, geçici sahte sonuçlar veya işlevsiz butonlarla tamamlanmış izlenimi verme.
- Yapılmamış özellikleri tamamlandı diye bildirme. Mock/demo veri kullanılıyorsa bunu açıkça belirt.
- Tasarım ve işlev geliştirmelerini küçük, kontrol edilebilir adımlara böl.

## 3. Önerilen teknoloji mimarisi

Projeyi şu teknoloji temeliyle oluştur:

- **Next.js (App Router)**
- **TypeScript**
- **React**
- **Tailwind CSS**
- **shadcn/ui** veya proje yapısına uygun erişilebilir UI bileşenleri
- **Lucide Icons**
- **Supabase:** PostgreSQL veritabanı, Authentication ve Storage
- Next.js Server Components / Server Actions / Route Handlers: uygun olan yerde güvenli sunucu işlemleri
- **Zod:** form ve veri doğrulama
- **React Hook Form:** karmaşık formlar gerekiyorsa
- **Git:** sürüm kontrolü
- **Vercel:** dağıtım için uygun seçenek; Supabase ayrı backend/veritabanı hizmeti olarak kullanılır

Kurulumdan önce bilgisayarda Node.js, npm, Git ve gerekli araçların mevcut olup olmadığını kontrol et. Var olan uyumlu sürümleri sebepsiz yere kaldırma veya yeniden kurma. Eksik araç varsa kurulum adımlarını sırayla uygula ve doğrula.

Kütüphane eklemeden önce gerçekten gerekli olup olmadığını değerlendir. Gereksiz bağımlılık ekleme.

## 4. Kod kalitesi ve klasör yapısı

- Modüler, okunabilir ve bakımı kolay kod yaz.
- İş mantığını doğrudan UI bileşenlerine yığma.
- Ürün, stok, satış, gider, rapor ve kullanıcı yönetimini ayrı modüller halinde tasarla.
- Tekrarlanan kodları ortak bileşen veya servislerle düzenle.
- TypeScript tiplerini doğru kullan; `any` kullanımından kaçın.
- Formlarda boş, hatalı, aşırı uzun ve geçersiz verileri kontrol et.
- Loading, empty, success ve error durumlarını tasarla.
- Responsive ve erişilebilir arayüz oluştur.
- Türkçe arayüz kullan; tarih, sayı ve para biçimlerini Türkiye formatına uygun göster.
- Para birimi varsayılan olarak Türk Lirası (TRY / ₺) olsun. İleride farklı para birimi ihtiyacı olursa mimariyi genişletilebilir tut.
- Fiyat ve finansal hesaplarda kayan nokta hatalarını önleyecek uygun veri tipleri kullan. Veritabanında para tutarlarını kuruş mantığıyla integer veya uygun decimal tipinde sakla; JavaScript hesaplarında güvenli yaklaşım uygula.

Önerilen modüler yapı:
- `app/` — public sayfalar, admin rotaları ve API/Server Handler'lar
- `components/` — ortak UI ve modül bileşenleri
- `features/` — products, inventory, sales, expenses, reports, settings gibi alan bazlı modüller
- `lib/` — Supabase istemcileri, doğrulama, yardımcı fonksiyonlar
- `types/` — ortak veri tipleri
- `supabase/` — migration, seed ve veritabanı konfigürasyon dosyaları
- `docs/` — mimari, kurulum ve kullanım notları

Mevcut projeye göre bu yapıyı uyarlayabilirsin; sırf bu örneğe uymak için çalışan yapıyı bozma.

## 5. Kullanıcı arayüzü ve tasarım yaklaşımı

- Görünüm modern, kaliteli, sıcak, güven veren ve halı mağazasına uygun olmalı.
- Tasarım jenerik bir yapay zekâ şablonu gibi görünmemeli.
- Halı fotoğrafları ana görsel odak olmalı. Ürün fotoğrafının önüne geçen gereksiz animasyon, parlak gradient, cam efekti, aşırı kart, rozet ve dekoratif şekiller kullanma.
- Sade renk paleti, iyi tipografi, dengeli boşluk ve güçlü görsel hiyerarşi kullan.
- Mağaza adı/logo/renkleri henüz belli değilse bunları değiştirilebilir ayarlar olarak tasarla; rastgele gerçek marka bilgisi uydurma.
- Public vitrin ile admin paneli farklı kullanım amaçlarına göre tasarlansın.
- Admin paneli masaüstünde verimli, tablette ve telefonda kullanılabilir olsun.
- Tüm buton, filtre, arama, form, modal ve menüler gerçekten çalışmalı.
- Türkçe metinlerde düzgün imla kullan. Lorem ipsum veya rastgele ürün metinlerini gerçek içerik gibi sunma.

## 6. Public mağaza vitrini

En az şu sayfaları oluştur:

- Ana sayfa
- Halı kataloğu / tüm ürünler
- Kategori veya koleksiyon sayfaları
- Ürün detay sayfası
- Mağazamız / hakkımızda
- İletişim ve mağaza konumu
- Gizlilik ve iletişim bilgilendirmeleri için temel sayfalar

Vitrin özellikleri:
- Ürün fotoğrafları ve birden fazla fotoğraf desteği
- Ürün adı, açıklaması, ürün kodu, ölçüsü, marka/modeli, renk/desen, malzeme veya tür gibi isteğe bağlı alanlar
- Mağazanın belirlediği satış fiyatı ve isteğe bağlı kampanyalı fiyat
- Kategori ve filtreleme
- Ürün arama
- Stokta / tükendi / mağazaya sor gibi müşteriye gösterilecek stok etiketi; mağaza ayarına göre gerçek stok miktarını göstermeme
- Vitrinde göster/gizle seçeneği
- WhatsApp ile ürün hakkında soru sorma
- Telefon ve WhatsApp iletişim butonları
- Mağaza adresi, harita bağlantısı, çalışma saatleri ve sosyal medya bağlantıları
- SEO dostu başlıklar, açıklamalar, ürün URL'leri, sitemap ve robots ayarları
- Mobil cihazlarda hızlı ve doğru görüntüleme

WhatsApp bağlantısı:
- Mağaza WhatsApp numarası admin ayarlarından girilmeli.
- Ürün sayfasındaki buton, ürün adı/kodu/ölçüsü ve fiyat bilgisini içeren önceden hazırlanmış bir mesajla WhatsApp'ı açmalı.
- Mesaj URL-encode edilmeli.
- Numara veya ürün bilgisi eksikse bozuk bağlantı üretme; kullanıcıya uygun uyarı göster.
- WhatsApp mesajı müşterinin kendi cihazından gönderilir. Site otomatik mesaj gönderdiğini iddia etme.

## 7. Ürün ve halı veri modeli

Ürün alanlarını ihtiyaca göre tasarla. Önerilen alanlar:

- Ürün ID
- Ürün adı
- Ürün/SKU kodu (benzersiz)
- Barkod (opsiyonel)
- Kategori
- Marka veya koleksiyon (opsiyonel)
- Ölçü: en, boy ve gösterim metni (ör. 160 × 230 cm)
- Renk, desen, materyal/tür ve açıklama (opsiyonel)
- Ürün fotoğrafları
- Alış maliyeti
- Satış fiyatı
- Kampanyalı fiyat (opsiyonel)
- Mevcut stok adedi
- Minimum stok uyarı seviyesi
- Vitrinde yayınlanma durumu
- Aktif/pasif durumu
- Tedarikçi bilgisi (opsiyonel)
- Oluşturulma ve güncellenme zamanı

Her mağazanın satış şekli aynı olmayabilir. Halılar adetle, takım/seriyle veya ölçü varyantlarıyla satılabilir. İlk sürümde ürün bazında adet stok takibi kur; farklı ölçü veya varyantların ayrı stokları gerekiyorsa varyant modelini kullan. Stok davranışını varsayımla karıştırma; proje analizinde açıkça belgele.

## 8. Stok ve envanter yönetimi

Admin panelinde:
- Ürün ekleme, düzenleme, arşivleme ve silme (satış geçmişi olan ürünlerde tercihen silmek yerine arşivleme)
- Stok girişi
- Satıştan otomatik stok düşme
- İade veya iptal işleminde kontrollü stok geri ekleme
- Stok düzeltme ve sayım
- Stok hareket geçmişi
- Minimum stok uyarısı
- Tükendi / stokta / az stok filtreleri
- Ürün kodu, ürün adı ve kategoriyle arama
- Stok raporu ve stok değerini maliyet üzerinden hesaplama

Her stok değişimi kayıt altına alınmalı:
- Ürün
- Hareket türü (alış/giriş, satış, iade, sayım düzeltmesi, fire/hasar vb.)
- Değişim miktarı
- Önceki ve sonraki miktar
- İşlem tarihi
- İlgili satış/alış kaydı
- İşlemi yapan kullanıcı
- Açıklama

Stok hareketleri geçmişten silinerek kayıt bütünlüğü bozulmamalı. Düzeltme gerekiyorsa yeni bir düzeltme hareketi oluştur.

## 9. Satış, kasa, gider ve ciro takibi

İlk sürümde mağaza içi satış kayıt sistemi oluştur. Online ödeme zorunlu değil.

Satış ekranı:
- Ürün arama ve satışa ekleme
- Adet/miktar
- Satış fiyatı ve izinli indirim
- Ara toplam ve toplam
- Ödeme yöntemi: nakit, kart, havale/EFT ve gerektiğinde diğer
- Satış tarihi
- İsteğe bağlı müşteri adı/telefonu
- Satış notu
- Satışı tamamla, taslak veya iptal akışı
- Satış tamamlandığında stoktan doğru miktarda düşme
- Satış fişi / yazdırılabilir satış özeti
- Satış geçmişi ve detay sayfası
- İade ve iptal işlemleri için izlenebilir kayıt

Finans dashboard:
- Günlük, haftalık, aylık ve tarih aralığına göre ciro
- Satış adedi ve ortalama satış tutarı
- Satılan ürünler
- Satışların ödeme yöntemine göre dağılımı
- Toplam gider
- Brüt kâr tahmini (satış geliri − satılan ürünlerin kayıtlı maliyeti)
- Net işletme sonucu için gelir/gider kayıtları ve açıkça tanımlanmış hesaplama
- Stok maliyet değeri
- Düşük stok ve tükenen ürünler
- Önceki dönemle karşılaştırma

Gider modülü:
- Gider kategorisi
- Tutar
- Tarih
- Ödeme yöntemi
- Açıklama
- Belge/fotoğraf ekleme (uygun Storage altyapısı varsa)
- Kaydı oluşturan kullanıcı

**Muhasebe sınırı:** Bu modül mağaza içi yönetim, satış, kasa ve temel gelir-gider takibi sağlar. Resmî muhasebe, vergi beyannamesi, e-Fatura/e-Arşiv veya yasal defter sistemi olduğu iddiasında bulunma. Bu ihtiyaçlar doğarsa ilgili mevzuata uygun entegrasyon ayrıca planlanmalıdır. Kâr göstergelerini “kayıtlı maliyetlere göre tahmini” şeklinde doğru adlandır.

Finansal kayıtları doğrudan silmek yerine iptal/düzeltme işlemleriyle geçmişi koru. Ciro, iade ve iptal hesaplarını net biçimde ayır.

## 10. Yönetim paneli ve yetkilendirme

- Admin paneli login gerektirsin.
- İlk kurulumda güvenli admin hesabı oluşturma yöntemi belgelenmeli; herkese açık sabit admin şifresi veya arka kapı bırakma.
- Supabase Auth kullan.
- Kullanıcı rolleri: başlangıçta Owner/Admin ve Staff/Satış Personeli gibi temel roller; yetkileri ayrı tanımla.
- Personel yalnızca yetkili olduğu ekran ve işlemleri görebilsin.
- Finansal raporlar, kullanıcı yönetimi, ayarlar ve maliyet bilgileri role göre kısıtlanabilsin.
- Güvenliği sadece UI'da buton gizleyerek sağlama; sunucu tarafında ve Supabase RLS politikalarında doğrula.
- Supabase Row Level Security (RLS) etkinleştir ve tablolar için doğru politikaları yaz.
- Servis rolü anahtarını tarayıcıya gönderme.
- Kimlik doğrulama, oturum, yetki kontrolü ve hata durumlarını test et.

## 11. Önerilen veri tabloları

İhtiyaca göre normalize edilmiş bir PostgreSQL veri modeli kur. En az şu alanları değerlendir:

- `profiles` / `users`
- `categories`
- `products`
- `product_images`
- `inventory_movements`
- `suppliers` (gerekiyorsa)
- `purchases` ve `purchase_items` (stok girişini alış faturası/alış kaydıyla ilişkilendirmek için)
- `sales` ve `sale_items`
- `expenses`
- `returns` veya satış iade kayıtları
- `store_settings`
- `audit_logs` (kritik işlemler için)

Satış kaleminde ürünün işlem anındaki adı, kodu, maliyeti ve satış fiyatı gibi snapshot bilgileri tutulmalı; ürün daha sonra değişse bile geçmiş satış raporu bozulmamalı.

Stok ve satış işlemlerinde veri tutarlılığını koru. Satış kaydı oluşturma ve stok düşme işlemleri mümkün olduğunca veritabanı transaction/RPC gibi atomik yöntemle yapılmalı. Aynı ürün için eşzamanlı satışlarda negatif stok veya çift kayıt riskini önle.

## 12. Dosya ve fotoğraf yönetimi

- Ürün görsellerini Supabase Storage veya uygun yapılandırılmış depolama alanında tut.
- Görselleri optimize et; uygun boyut, format, alt metin ve lazy loading kullan.
- Admin panelinden ürün görseli yükleme, sıralama, değiştirme ve kaldırma çalışmalı.
- Storage erişim politikalarını güvenli ayarla.
- Yüklenen dosyanın türünü ve boyutunu doğrula.
- Görsel yüklenemediğinde düzgün placeholder ve hata mesajı göster.

## 13. Güvenlik, gizlilik ve SEO

- Public sayfalar yalnızca vitrinde yayınlanması onaylanmış ürün ve mağaza bilgilerini gösterir.
- Admin, stok maliyeti, alış fiyatı, satış kayıtları, müşteri bilgileri ve finans raporları public API veya HTML içinde açığa çıkmaz.
- Admin ve özel uygulama rotaları arama motorlarına indeksletilmez.
- Formlarda doğrulama, erişim kontrolü ve güvenli hata mesajları uygula.
- Kişisel müşteri bilgilerini yalnızca gerekli olduğunda tut; gereksiz veri toplama.
- SEO public vitrinde uygulanmalı; admin paneli SEO hedefi değildir.
- Sitemap, metadata, canonical ve ürün sayfalarının paylaşılabilir URL'lerini düzgün yapılandır.
- Uygulamanın güvenlik ve gizlilik metinlerini gerçek kullanımına göre hazırla; hukuki uyum garantisi iddia etme.

## 14. Test ve tamamlanma ölçütleri

Her modül için en az:
- TypeScript kontrolü
- Lint
- Build
- Kritik form ve işlem testleri
- Responsive kontrol
- Yetkisiz erişim testi
- Hata/boş/loading durumları kontrolü

Özellikle şu senaryoları doğrula:
1. Admin ürün ekler, fotoğraf yükler ve vitrinde yayınlar.
2. Public kullanıcı ürünleri görür ve filtreler.
3. Ürün WhatsApp butonu doğru ürün bilgileriyle mesaj oluşturur.
4. Admin stok girişi yapar; hareket kaydı oluşur.
5. Satış tamamlanınca stok doğru miktarda düşer.
6. İade/iptal akışı stok ve raporları doğru etkiler.
7. Ciro ve gider raporları kayıtlarla tutarlıdır.
8. Staff rolü yetkisiz finansal alanlara erişemez.
9. Public kullanıcı admin verilerine erişemez.
10. Sayfalar mobil ve masaüstünde kullanılabilir.

## 15. Geliştirme aşamaları

Projeyi aşağıdaki aşamalarla geliştir. Her aşama sonunda test ve kısa rapor ver; bir sonraki aşamaya geçmeden önce kritik hataları çöz.

### Aşama 0 — Analiz ve temel kurulum
- Proje klasörü ve araçları incele
- Teknoloji mimarisini ve klasör yapısını oluştur
- Node.js/npm/Git kontrolü
- Next.js ve temel UI altyapısı
- Supabase bağlantı planı
- `.env.example`, README ve kurulum notları
- Git başlangıç commit'i
- Henüz karmaşık modülleri geliştirme

### Aşama 1 — Tasarım sistemi ve public vitrin
- Mağaza kimliği için değiştirilebilir ayarlar
- Ana sayfa, katalog, ürün detayları, mağaza ve iletişim sayfaları
- Responsive tasarım
- İlk aşamada Supabase bağlantısı hazır değilse yalnızca açıkça demo olduğu belirtilen geçici örnek veriler kullan
- Ürün tasarımını ve navigasyonu kullanıcıya gösterip onay al

### Aşama 2 — Supabase, kimlik doğrulama ve admin temel yapısı
- Veritabanı migration'ları
- Auth, roller ve RLS
- Admin paneli layout ve navigasyonu
- Mağaza ayarları
- Güvenli giriş ve çıkış

### Aşama 3 — Ürün ve fotoğraf yönetimi
- Ürün CRUD
- Kategori yönetimi
- Fotoğraf yükleme
- Fiyat ve vitrinde yayınlama
- Public vitrini gerçek veritabanına bağlama

### Aşama 4 — Stok ve alış kayıtları
- Stok girişleri
- Alış kayıtları ve maliyet
- Stok hareketleri
- Sayım/düzeltme
- Minimum stok uyarıları

### Aşama 5 — Satış ve kasa
- Mağaza içi satış ekranı
- Satış kalemleri ve ödeme yöntemleri
- Stok düşümü
- Satış geçmişi
- İade/iptal akışı

### Aşama 6 — Gider ve raporlama
- Gider kayıtları
- Ciro, kâr tahmini ve stok değeri
- Tarih filtreleri ve raporlar
- Dashboard

### Aşama 7 — Son kontrol ve yayın
- Yetki ve güvenlik kontrolleri
- Test, lint, TypeScript ve production build
- SEO, performans ve mobil kontroller
- Supabase/Vercel deployment yönergesi
- Yedekleme, veri dışa aktarma ve işletme kullanım dokümanı
- Canlıya geçmeden önce kullanıcıdan son onay

## 16. Antigravity'nin her aşama sonunda rapor formatı

Her aşama sonunda kısa bir rapor sun:

- Tamamlanan işler
- Oluşturulan/değiştirilen önemli dosyalar
- Çalıştırılan testler ve sonuçları
- Henüz tamamlanmayan veya riskli noktalar
- Kullanıcının yapması gereken ayarlar (ör. Supabase projesi, `.env` değerleri, mağaza WhatsApp numarası)
- Önerilen sonraki aşama

**Şimdi yalnızca Aşama 0 ile başla.** Önce projeyi ve araçları analiz et, kurulum temelini hazırla, test et ve raporla. Kullanıcı onayı olmadan Aşama 1 ve sonraki modüllere geçme.
