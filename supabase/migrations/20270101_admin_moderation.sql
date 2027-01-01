-- ============================================================================
-- Migration Sahla — 2027-01-01 (Admin & Modération)
-- 1. Colonne `is_admin` sur `public.profiles` + protection anti-escalade
--    de privilèges (un utilisateur ne peut pas s'auto-promouvoir admin).
-- 2. Fonction `public.is_admin()` (`security definer`) + politiques RLS admin
--    pour modérer annonces, signalements, sourcing, liste d'attente et stock.
-- 3. Promotion du compte fondateur (`ab.rachik@gmail.com`).
-- ============================================================================

-- 1. Colonne `is_admin`
alter table public.profiles
  add column if not exists is_admin boolean not null default false;

-- Empêche un utilisateur standard de modifier `is_admin` lui-même via l'API client
create or replace function public.prevent_self_admin_escalation()
returns trigger
language plpgsql
as $$
begin
  if new.is_admin is distinct from old.is_admin then
    if current_user in ('authenticated', 'anon') then
      raise exception 'Modification du statut administrateur non autorisée.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_profiles_prevent_admin_escalation on public.profiles;
create trigger trg_profiles_prevent_admin_escalation
  before update on public.profiles
  for each row execute function public.prevent_self_admin_escalation();

-- 2. Helper `public.is_admin()`
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select p.is_admin from public.profiles p where p.id = auth.uid()),
    false
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- 3. Politiques RLS Admin (cumulatives avec les politiques existantes)
drop policy if exists "listings_admin_read_all" on public.listings;
create policy "listings_admin_read_all"
  on public.listings for select
  to authenticated
  using (public.is_admin());

drop policy if exists "listings_admin_update_all" on public.listings;
create policy "listings_admin_update_all"
  on public.listings for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "listings_admin_delete_all" on public.listings;
create policy "listings_admin_delete_all"
  on public.listings for delete
  to authenticated
  using (public.is_admin());

drop policy if exists "listing_reports_admin_read" on public.listing_reports;
create policy "listing_reports_admin_read"
  on public.listing_reports for select
  to authenticated
  using (public.is_admin());

drop policy if exists "listing_reports_admin_update" on public.listing_reports;
create policy "listing_reports_admin_update"
  on public.listing_reports for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "sourcing_requests_admin_read" on public.sourcing_requests;
create policy "sourcing_requests_admin_read"
  on public.sourcing_requests for select
  to authenticated
  using (public.is_admin());

drop policy if exists "sourcing_requests_admin_update" on public.sourcing_requests;
create policy "sourcing_requests_admin_update"
  on public.sourcing_requests for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "city_waitlist_admin_read" on public.city_waitlist;
create policy "city_waitlist_admin_read"
  on public.city_waitlist for select
  to authenticated
  using (public.is_admin());

drop policy if exists "sourcing_inventory_admin_all" on public.sourcing_inventory;
create policy "sourcing_inventory_admin_all"
  on public.sourcing_inventory for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Privilèges explicites côté `authenticated` (filtrés ensuite strictement par RLS)
grant select, update on public.listing_reports to authenticated;
grant update on public.sourcing_requests to authenticated;
grant select on public.city_waitlist to authenticated;
grant insert, update, delete on public.sourcing_inventory to authenticated;

-- 4. Promotion du compte fondateur
update public.profiles p
set is_admin = true
from auth.users u
where u.id = p.id
  and lower(u.email) = 'ab.rachik@gmail.com';
