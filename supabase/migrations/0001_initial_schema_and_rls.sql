-- Halı Mağazası — Aşama 2 Temel PostgreSQL Şeması ve Row Level Security (RLS)
-- Tüm parasal tutarlar kayan nokta hatasını önlemek için tam sayı KURUŞ (bigint) olarak saklanır.

create extension if not exists "pgcrypto";

-- 1. Kullanıcı rolleri ve profiller
create type public.user_role as enum ('owner', 'staff');
create type public.public_stock_status as enum ('in_stock', 'out_of_stock', 'ask_store');
create type public.inventory_movement_type as enum ('purchase', 'sale', 'return', 'adjustment', 'damage');
create type public.payment_method as enum ('cash', 'card', 'transfer', 'other');
create type public.sale_status as enum ('completed', 'cancelled', 'returned');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  role public.user_role not null default 'staff',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Mağaza ayarları (tek satır: id = 1)
create table public.store_settings (
  id integer primary key default 1 check (id = 1),
  store_name text not null default 'Halıcı',
  tagline text not null default 'El dokuması ve makine halıları, mağazamızda sizi bekliyor.',
  phone text not null default '',
  whatsapp_number text not null default '',
  address text not null default '',
  map_url text not null default '',
  map_embed_url text not null default '',
  working_hours jsonb not null default '[]'::jsonb,
  instagram_url text not null default '',
  facebook_url text not null default '',
  stock_display_mode text not null default 'status_only' check (stock_display_mode in ('status_only', 'ask_when_low')),
  is_demo boolean not null default false,
  updated_at timestamptz not null default now()
);

-- 3. Kategoriler ve Tedarikçiler
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact_name text,
  phone text,
  notes text,
  created_at timestamptz not null default now()
);

-- 4. Ürünler (Halılar) ve Ürün Fotoğrafları
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  sku text not null unique,
  barcode text,
  name text not null,
  category_slug text not null references public.categories(slug) on update cascade,
  brand text,
  width_cm integer not null check (width_cm > 0),
  length_cm integer not null check (length_cm > 0),
  pile_height_mm numeric(4,1),
  yarn_type text not null,
  color text not null,
  tone text not null default '#4b4c4e',
  pattern text,
  rack_location text,
  supplier_name text,
  description text not null default '',
  cost_kurus bigint not null default 0 check (cost_kurus >= 0),
  price_kurus bigint not null check (price_kurus >= 0),
  sale_price_kurus bigint check (sale_price_kurus is null or sale_price_kurus >= 0),
  stock_qty integer not null default 0 check (stock_qty >= 0),
  min_stock_qty integer not null default 2 check (min_stock_qty >= 0),
  stock_status_override public.public_stock_status,
  is_published boolean not null default true,
  is_featured boolean not null default false,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  alt_text text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 5. Stok Hareketleri (Silinmez denetim izi)
create table public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete restrict,
  movement_type public.inventory_movement_type not null,
  delta_qty integer not null check (delta_qty <> 0),
  previous_qty integer not null,
  next_qty integer not null check (next_qty >= 0),
  unit_cost_kurus bigint,
  reference_sale_id uuid,
  note text not null default '',
  actor_name text not null,
  created_at timestamptz not null default now()
);

-- 6. Mağaza İçi Satışlar ve Snapshot Satış Kalemleri
create table public.sales (
  id uuid primary key default gen_random_uuid(),
  receipt_no text not null unique,
  status public.sale_status not null default 'completed',
  payment_method public.payment_method not null,
  subtotal_kurus bigint not null check (subtotal_kurus >= 0),
  discount_kurus bigint not null default 0 check (discount_kurus >= 0),
  total_kurus bigint not null check (total_kurus >= 0),
  total_cost_snapshot_kurus bigint not null default 0,
  customer_name text,
  customer_phone text,
  note text,
  sold_by_name text not null,
  cancelled_reason text,
  sold_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  product_name_snapshot text not null,
  sku_snapshot text not null,
  size_snapshot text not null,
  quantity integer not null check (quantity > 0),
  unit_cost_snapshot_kurus bigint not null default 0,
  unit_price_snapshot_kurus bigint not null check (unit_price_snapshot_kurus >= 0),
  line_total_kurus bigint not null check (line_total_kurus >= 0)
);

-- 7. Giderler ve Denetim Kayıtları
create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  amount_kurus bigint not null check (amount_kurus > 0),
  payment_method public.payment_method not null default 'cash',
  expense_date date not null default current_date,
  description text not null,
  is_cancelled boolean not null default false,
  created_by_name text not null,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  entity_type text not null,
  entity_id text,
  summary text not null,
  actor_name text not null,
  created_at timestamptz not null default now()
);

-- Public Vitrin için güvenli görünüm (alış maliyeti ve gerçek stok adedini GİZLER)
create or replace view public.public_catalog_products as
select
  p.id,
  p.slug,
  p.sku as code,
  p.name,
  p.category_slug,
  p.brand,
  p.width_cm,
  p.length_cm,
  p.yarn_type as material,
  p.color,
  p.tone,
  p.pattern,
  p.description,
  p.price_kurus,
  p.sale_price_kurus,
  p.is_featured,
  case
    when p.stock_status_override is not null then p.stock_status_override
    when p.stock_qty <= 0 then 'out_of_stock'::public.public_stock_status
    else 'in_stock'::public.public_stock_status
  end as stock_status
from public.products p
where p.is_published = true and p.is_archived = false;

-- Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.store_settings enable row level security;
alter table public.categories enable row level security;
alter table public.suppliers enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.expenses enable row level security;
alter table public.audit_logs enable row level security;

create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid() and is_active = true;
$$;

-- Public okuma politikaları (yalnızca vitrin ayarları, aktif kategoriler ve ürün görselleri)
create policy "Public read store_settings" on public.store_settings
  for select using (true);

create policy "Public read active categories" on public.categories
  for select using (is_active = true);

create policy "Staff and Owner read products" on public.products
  for select using (public.current_user_role() in ('owner', 'staff'));

create policy "Owner and Staff manage products" on public.products
  for all using (public.current_user_role() in ('owner', 'staff'));

create policy "Public read published product images" on public.product_images
  for select using (
    exists (
      select 1 from public.products p
      where p.id = product_images.product_id
        and p.is_published = true
        and p.is_archived = false
    )
    or public.current_user_role() in ('owner', 'staff')
  );

create policy "Staff and Owner read/insert inventory movements" on public.inventory_movements
  for select using (public.current_user_role() in ('owner', 'staff'));

create policy "Staff and Owner insert inventory movements" on public.inventory_movements
  for insert with check (public.current_user_role() in ('owner', 'staff'));

create policy "Staff and Owner manage sales" on public.sales
  for all using (public.current_user_role() in ('owner', 'staff'));

create policy "Staff and Owner manage sale_items" on public.sale_items
  for all using (public.current_user_role() in ('owner', 'staff'));

-- Finansal tablolar ve mağaza ayarları yazma yetkisi YALNIZCA owner rolündedir
create policy "Owner only expenses" on public.expenses
  for all using (public.current_user_role() = 'owner');

create policy "Owner only suppliers" on public.suppliers
  for all using (public.current_user_role() = 'owner');

create policy "Owner only update store_settings" on public.store_settings
  for update using (public.current_user_role() = 'owner');

create policy "Owner only profiles" on public.profiles
  for all using (public.current_user_role() = 'owner' or id = auth.uid());

create policy "Owner read audit_logs, staff insert" on public.audit_logs
  for select using (public.current_user_role() = 'owner');

create policy "Staff and Owner insert audit_logs" on public.audit_logs
  for insert with check (public.current_user_role() in ('owner', 'staff'));
