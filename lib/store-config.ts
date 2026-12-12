/**
 * Mağaza kimliği ve iletişim ayarları.
 *
 * DİKKAT: `isDemo: true` iken vitrin demo ürün verisi kullanır; telefon, WhatsApp ve
 * adres alanları admin ayarlarından doldurulacaktır.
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
  /** Boş bırakılırsa telefon butonu gösterilmez. */
  phone: string;
  /** Uluslararası/yerel formatta olabilir; whatsapp.ts normalize eder. Boşsa buton uyarı verir. */
  whatsappNumber: string;
  address: string;
  mapUrl: string;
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
  phone: "",
  whatsappNumber: "",
  address: "",
  mapUrl: "",
  workingHours: [],
  social: { instagram: "", facebook: "" },
};
