/**
 * Mağaza kimliği ve iletişim ayarları.
 *
 * DİKKAT: Aşağıdaki değerler DEMO / yer tutucudur. Gerçek mağaza adı, logo, adres ve
 * telefon bilgileri henüz bilinmiyor. Aşama 2'den itibaren bu ayarlar veritabanındaki
 * `store_settings` tablosundan, admin panelinden yönetilecektir.
 */
export interface StoreConfig {
  /** true iken vitrin demo uyarısı gösterir ve arama motorlarına kapalıdır. */
  isDemo: boolean;
  name: string;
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
  name: "Halı Mağazası",
  tagline: "El dokuması ve makine halıları, mağazamızda sizi bekliyor.",
  phone: "",
  whatsappNumber: "",
  address: "",
  mapUrl: "",
  workingHours: [],
  social: { instagram: "", facebook: "" },
};
