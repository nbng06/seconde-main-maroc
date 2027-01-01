-- ============================================================================
-- Migration Sahla — 2027-01-01 (Sécurité : empêcher l'auto-validation vendeur)
-- 1. Empêche un vendeur non-administrateur de créer une annonce directement en
--    `active`, `reserved`, `sold` ou `archived`.
-- 2. Empêche un vendeur non-administrateur de faire passer sa propre annonce
--    depuis `draft`, `pending_review` ou `archived` vers `active`, `reserved`
--    ou `sold` via l'API client.
-- ============================================================================

create or replace function public.enforce_initial_listing_status()
returns trigger
language plpgsql
as $$
begin
  if current_user = 'anon' then
    if new.status not in ('draft', 'pending_review') then
      raise exception 'Toute nouvelle annonce doit passer par la vérification.';
    end if;
  elsif current_user = 'authenticated' and not coalesce(public.is_admin(), false) then
    if new.status not in ('draft', 'pending_review') then
      raise exception 'Toute nouvelle annonce doit passer par la vérification.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_listings_enforce_initial_status on public.listings;
create trigger trg_listings_enforce_initial_status
  before insert on public.listings
  for each row execute function public.enforce_initial_listing_status();

create or replace function public.prevent_seller_self_approval()
returns trigger
language plpgsql
as $$
begin
  if new.status is distinct from old.status then
    if current_user = 'anon' then
      raise exception 'Modification du statut non autorisée.';
    elsif current_user = 'authenticated' and not coalesce(public.is_admin(), false) then
      if old.status in ('draft', 'pending_review', 'archived')
         and new.status in ('active', 'reserved', 'sold') then
        raise exception 'Seul un administrateur peut publier ou réactiver cette annonce.';
      end if;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_listings_prevent_self_approval on public.listings;
create trigger trg_listings_prevent_self_approval
  before update on public.listings
  for each row execute function public.prevent_seller_self_approval();
