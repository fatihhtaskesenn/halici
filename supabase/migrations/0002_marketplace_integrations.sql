-- Pazaryeri Hesap Bağlantıları ve Halı Fiyat/Stok Aktarım Kuralları (Trendyol, Hepsiburada, N11, Amazon TR, ÇiçekSepeti)
-- API anahtarları yalnızca owner yetkisiyle sunucu tarafında okunur; public erişime kapalıdır.

create table public.marketplace_integrations (
  platform text primary key check (platform in ('trendyol', 'hepsiburada', 'n11', 'amazon_tr', 'ciceksepeti')),
  display_name text not null,
  is_connected boolean not null default false,
  is_active boolean not null default false,
  store_title text not null default '',
  seller_id text not null default '',
  api_key_encrypted text not null default '',
  api_secret_encrypted text not null default '',
  commission_rate_pct numeric(5,2) not null default 18.00 check (commission_rate_pct >= 0 and commission_rate_pct <= 80),
  price_markup_pct numeric(5,2) not null default 15.00 check (price_markup_pct >= -50 and price_markup_pct <= 300),
  shipping_fee_kurus bigint not null default 25000 check (shipping_fee_kurus >= 0),
  stock_safety_buffer integer not null default 1 check (stock_safety_buffer >= 0),
  prep_time_days integer not null default 2 check (prep_time_days >= 0 and prep_time_days <= 30),
  shipping_template text not null default '',
  sku_prefix text not null default '',
  auto_sync_stock boolean not null default true,
  auto_sync_price boolean not null default true,
  only_published_products boolean not null default true,
  synced_product_count integer not null default 0,
  last_prepared_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.marketplace_integrations enable row level security;

create policy "Owner only marketplace_integrations" on public.marketplace_integrations
  for all using (public.current_user_role() = 'owner');
