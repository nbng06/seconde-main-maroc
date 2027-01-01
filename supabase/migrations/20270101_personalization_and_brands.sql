-- ============================================================================
-- Migration Sahla — 2027-01-01
-- 1. Préférences profil (genre + marques, matières, couleurs) pour le flux
--    personnalisé façon Vinted.
-- 2. Table `public.user_events` (signaux privés : vues, favoris, filtres,
--    clics WhatsApp) strictement isolée par RLS (loi 09-08).
-- 3. Mise à jour du trigger `handle_new_user()` pour enregistrer
--    `gender_preference` dès l'inscription.
-- 4. Ajout des marques manquantes de vêtements/baskets (Fred Perry, Gymshark,
--    Jordan, Vans).
-- ============================================================================

-- 1. Colonnes de personnalisation sur `public.profiles`
alter table public.profiles
  add column if not exists gender_preference text
    check (gender_preference is null or gender_preference in ('femme', 'homme')),
  add column if not exists preferred_brands text[] not null default '{}',
  add column if not exists preferred_materials text[] not null default '{}',
  add column if not exists preferred_colors text[] not null default '{}';

-- 2. Trigger d'inscription mis à jour avec `gender_preference`
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  base_username text;
  raw_gender text;
  safe_gender text;
begin
  base_username := regexp_replace(lower(split_part(coalesce(new.email, 'membre'), '@', 1)), '[^a-z0-9_]', '_', 'g');
  if char_length(base_username) < 3 then
    base_username := 'membre';
  end if;
  base_username := base_username || '_' || substr(replace(new.id::text, '-', ''), 1, 6);

  raw_gender := lower(trim(coalesce(new.raw_user_meta_data ->> 'gender_preference', '')));
  if raw_gender in ('femme', 'homme') then
    safe_gender := raw_gender;
  else
    safe_gender := null;
  end if;

  insert into public.profiles (id, username, full_name, city, gender_preference)
  values (
    new.id,
    base_username,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, 'Membre'), '@', 1)),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'city'), ''), 'Casablanca'),
    safe_gender
  )
  on conflict (id) do update set
    gender_preference = coalesce(public.profiles.gender_preference, excluded.gender_preference);
  return new;
end;
$$;

-- 3. Table `public.user_events` (signaux de personnalisation privés par utilisateur)
create table if not exists public.user_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  event_type text not null
    check (event_type in ('view_listing', 'favorite_add', 'filter_brand', 'filter_material', 'filter_color', 'whatsapp_click')),
  department text,
  brand_slug text,
  material_slug text,
  color text,
  listing_ref text,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_user_events_user_recent
  on public.user_events (user_id, created_at desc);

alter table public.user_events enable row level security;

drop policy if exists "user_events_read_own" on public.user_events;
create policy "user_events_read_own"
  on public.user_events for select using (auth.uid() = user_id);

drop policy if exists "user_events_insert_own" on public.user_events;
create policy "user_events_insert_own"
  on public.user_events for insert with check (auth.uid() = user_id);

drop policy if exists "user_events_delete_own" on public.user_events;
create policy "user_events_delete_own"
  on public.user_events for delete using (auth.uid() = user_id);

grant select, insert, delete on public.user_events to authenticated;

-- 4. Marques vêtements/baskets ajoutées (pour les annonces de lancement)
insert into public.brands (slug, name, tier, is_featured, is_verified)
values
  ('fred-perry', 'Fred Perry', 'premium',      false, true),
  ('gymshark',   'Gymshark',   'contemporary', false, true),
  ('jordan',     'Jordan',     'premium',      false, true),
  ('vans',       'Vans',       'contemporary', false, true)
on conflict (slug) do update set
  name = excluded.name,
  tier = excluded.tier,
  is_verified = excluded.is_verified;
