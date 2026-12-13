-- =============================================================================
-- HALICI — AŞAMA 2.2: SATICI VE PERSONEL PROFİL YÖNETİMİ
-- =============================================================================

alter table public.profiles
  add column if not exists email text not null default '',
  add column if not exists phone text not null default '',
  add column if not exists title text not null default 'Satış Personeli',
  add column if not exists notes text not null default '';

drop policy if exists "profiles_owner_manage" on public.profiles;
create policy "profiles_owner_manage"
  on public.profiles
  for all
  using (public.current_user_role() = 'owner')
  with check (public.current_user_role() = 'owner');
