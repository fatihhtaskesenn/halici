/**
 * Supabase PostgreSQL veritabanı şema tipleri için yer tutucu tanım.
 * Aşama 2'de migration'lar oluşturulduktan sonra `supabase gen types typescript`
 * komutuyla gerçek veritabanı şemasından üretilecektir.
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: Record<string, never>;
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
