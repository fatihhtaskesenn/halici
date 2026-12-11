/**
 * Para birimi kodu. İlk sürümde varsayılan TRY; ileride genişletilebilir.
 */
export type CurrencyCode = "TRY";

/**
 * Kayan nokta hatalarını önlemek için tüm parasal tutarlar tam sayı kuruş olarak taşınır.
 * Örnek: 1.499,90 TL = 149990 kuruş.
 */
export type KurusAmount = number;

/**
 * Uygulama içi yetkilendirme rolleri.
 * Aşama 2'de Supabase Auth ve RLS politikaları ile bağlanacaktır.
 */
export type UserRole = "owner" | "staff";

/**
 * Müşteriye gösterilecek stok etiketi durumları.
 */
export type PublicStockStatus = "in_stock" | "out_of_stock" | "ask_store";
