-- =============================================================================
-- HALICI — AŞAMA 2.3: TEDARİKÇİ / TOPTANCI YÖNETİM TABLOSU VE RLS
-- =============================================================================

create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  contact_name text not null default '',
  phone text not null default '',
  city text not null default '',
  notes text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_suppliers_updated_at on public.suppliers;
create trigger trg_suppliers_updated_at
  before update on public.suppliers
  for each row execute function public.set_updated_at();

alter table public.suppliers enable row level security;

drop policy if exists "suppliers_admin_read" on public.suppliers;
create policy "suppliers_admin_read"
  on public.suppliers
  for select
  using (public.is_active_staff());

drop policy if exists "suppliers_admin_write" on public.suppliers;
create policy "suppliers_admin_write"
  on public.suppliers
  for insert
  with check (public.is_active_staff());

drop policy if exists "suppliers_admin_update" on public.suppliers;
create policy "suppliers_admin_update"
  on public.suppliers
  for update
  using (public.is_active_staff())
  with check (public.is_active_staff());

drop policy if exists "suppliers_owner_delete" on public.suppliers;
create policy "suppliers_owner_delete"
  on public.suppliers
  for delete
  using (public.current_user_role() = 'owner');
