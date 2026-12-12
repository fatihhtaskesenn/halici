export interface StoreGalleryItem {
  src: string;
  alt: string;
  caption: string;
}

/**
 * Mağaza kimliği ve iletişim ayarları.
 *
 * DİKKAT: `isDemo: true` iken vitrin demo ürün verisi, geçici Gaziantep konumu ve
 * bilerek geçersiz bırakılmış örnek telefon numarası (+90 (000) 000 00 00) kullanır.
 * Aşama 2'den itibaren bu ayarlar `store_settings` tablosundan yönetilecektir.
 */
export interface StoreConfig {
  /** true iken vitrin demo uyarısı gösterir ve arama motorlarına kapalıdır. */
  isDemo: boolean;
  name: string;
  logoUrl: string;
  logoSquareUrl: string;
  homeVideoUrl: string;
  introVideoUrl: string;
  tagline: string;
  /** Geçici/geçersiz numara girildiğinde ekranda görünür ancak bozuk arama bağlantısı üretilmez. */
  phone: string;
  /** Uluslararası/yerel formatta olabilir; geçersiz/yer tutucu numara ise WhatsApp uyarı gösterir. */
  whatsappNumber: string;
  address: string;
  mapUrl: string;
  mapEmbedUrl: string;
  storeGallery: StoreGalleryItem[];
  workingHours: { day: string; hours: string }[];
  social: { instagram: string; facebook: string };
}

export const storeConfig: StoreConfig = {
  isDemo: true,
  name: "Halıcı",
  logoUrl: "/images/halici-logo.png",
  logoSquareUrl: "/images/halici-logo-square.png",
  homeVideoUrl: "/videos/halihome.mp4",
  introVideoUrl: "/videos/haliciintro.mp4",
  tagline: "El dokuması ve makine halıları, mağazamızda sizi bekliyor.",
  phone: "+90 (000) 000 00 00",
  whatsappNumber: "+90 (000) 000 00 00",
  address: "Gaziantep (Geçici örnek konum)",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Gaziantep",
  mapEmbedUrl: "https://www.google.com/maps?q=Gaziantep&z=12&output=embed",
  storeGallery: [
    {
      src: "/images/magaza/magaza-01.jpg",
      alt: "Halıcı mağaza dış cephe ve vitrin görünümü",
      caption: "Mağaza Dış Cephe ve Vitrin",
    },
    {
      src: "/images/magaza/magaza-02.jpg",
      alt: "Halıcı mağaza içi ana sergi salonu",
      caption: "Ana Sergi Salonu",
    },
    {
      src: "/images/magaza/magaza-03.jpg",
      alt: "Halıcı mağaza danışma ve koleksiyon alanı",
      caption: "Koleksiyon ve Danışma Alanı",
    },
    {
      src: "/images/magaza/magaza-04.jpg",
      alt: "Halıcı askılı halı sergi üniteleri yakın görünüm",
      caption: "Askılı Halı Sergi Üniteleri",
    },
    {
      src: "/images/magaza/magaza-05.jpg",
      alt: "Halıcı showroom halı stantları ve askı sistemleri",
      caption: "Showroom Sergi Detayı",
    },
  ],
  workingHours: [],
  social: { instagram: "", facebook: "" },
};
