-- ============================================================================
-- Seconde Main Maroc — Schéma Supabase (PostgreSQL)
-- Plateforme de seconde main haut de gamme au Maroc (devise : MAD)
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------

do $$
begin
  if not exists (select 1 from pg_type where typname = 'department_type') then
    create type public.department_type as enum ('femme', 'homme', 'enfants');
  end if;

  if not exists (select 1 from pg_type where typname = 'item_condition') then
    create type public.item_condition as enum (
      'new_with_tags',     -- Neuf avec étiquette (Vinted status_id = 6)
      'new_without_tags',  -- Neuf sans étiquette (Vinted status_id = 1)
      'very_good',         -- Très bon état (Vinted status_id = 2)
      'good',              -- Bon état (Vinted status_id = 3)
      'satisfactory'       -- Satisfaisant (Vinted status_id = 4)
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'material_origin') then
    create type public.material_origin as enum (
      'natural_plant',
      'natural_animal',
      'artificial_cellulosic',
      'weave_mixed',
      'synthetic'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'listing_status') then
    create type public.listing_status as enum (
      'draft',
      'pending_review',
      'changes_requested',
      'active',
      'reserved',
      'sold',
      'archived'
    );
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- Helper : updated_at automatique
-- ----------------------------------------------------------------------------

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- Table : profiles
-- ----------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique not null check (char_length(trim(username)) >= 3),
  full_name text,
  avatar_url text,
  bio text,
  city text not null check (char_length(trim(city)) > 0),
  phone_number text,
  age smallint check (age is null or (age between 16 and 120)),
  transaction_mode text not null default 'both'
    check (transaction_mode in ('hand_delivery', 'shipping', 'both')),
  gender_preference text check (gender_preference is null or gender_preference in ('femme', 'homme')),
  preferred_brands text[] not null default '{}',
  preferred_materials text[] not null default '{}',
  preferred_colors text[] not null default '{}',
  is_verified boolean not null default false,
  is_admin boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

create index if not exists idx_profiles_city on public.profiles (city);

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

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- Table : categories (hiérarchie rayon -> catégorie -> sous-catégorie)
-- ----------------------------------------------------------------------------

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.categories (id) on delete cascade,
  department public.department_type not null,
  slug text unique not null,
  name text not null,
  size_format text not null default 'one_size',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_categories_parent on public.categories (parent_id);
create index if not exists idx_categories_department on public.categories (department);

-- ----------------------------------------------------------------------------
-- Table : brands
-- ----------------------------------------------------------------------------

create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  tier text not null default 'contemporary'
    check (tier in ('luxury', 'designer', 'premium', 'contemporary', 'moroccan_atelier')),
  is_featured boolean not null default false,
  is_verified boolean not null default true,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_brands_tier on public.brands (tier);
create index if not exists idx_brands_name_lower on public.brands (lower(name));

-- ----------------------------------------------------------------------------
-- Table : materials (mise en avant des matières nobles)
-- ----------------------------------------------------------------------------

create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  origin public.material_origin not null,
  is_noble boolean not null default false,
  is_featured boolean not null default false,
  notes text,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_materials_noble on public.materials (is_noble, is_featured);

-- ----------------------------------------------------------------------------
-- Table : listings
-- Exige 3 emplacements photos distincts obligatoires + la ville
-- ----------------------------------------------------------------------------

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete restrict,
  brand_id uuid references public.brands (id) on delete set null,
  primary_material_id uuid not null references public.materials (id) on delete restrict,
  secondary_material_id uuid references public.materials (id) on delete set null,

  title text not null check (char_length(trim(title)) >= 5),
  description text not null check (char_length(trim(description)) >= 15),
  condition public.item_condition not null,
  size_label text not null check (char_length(trim(size_label)) > 0),
  measurements text,
  color text,
  composition_percentage smallint check (composition_percentage between 1 and 100),
  composition_details jsonb not null default '[]'::jsonb,

  price_mad numeric(10, 2) not null check (price_mad > 0),
  currency text not null default 'MAD' check (currency = 'MAD'),
  city text not null check (char_length(trim(city)) > 0),

  -- 3 emplacements photos obligatoires et distincts
  photo_front_url text not null check (char_length(trim(photo_front_url)) > 0),
  photo_brand_tag_url text not null check (char_length(trim(photo_brand_tag_url)) > 0),
  photo_composition_tag_url text not null check (char_length(trim(photo_composition_tag_url)) > 0),
  extra_photo_urls text[] not null default '{}',

  status public.listing_status not null default 'pending_review',
  moderation_reason text,
  moderation_note text,
  reviewed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  constraint chk_distinct_required_photos check (
    photo_front_url <> photo_brand_tag_url
    and photo_front_url <> photo_composition_tag_url
    and photo_brand_tag_url <> photo_composition_tag_url
  )
);

drop trigger if exists trg_listings_updated_at on public.listings;
create trigger trg_listings_updated_at
  before update on public.listings
  for each row execute function public.handle_updated_at();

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
  if current_user = 'anon' then
    if new.status is distinct from old.status
       or new.moderation_reason is distinct from old.moderation_reason
       or new.moderation_note is distinct from old.moderation_note
       or new.reviewed_at is distinct from old.reviewed_at then
      raise exception 'Modification non autorisée.';
    end if;
  elsif current_user = 'authenticated' and not coalesce(public.is_admin(), false) then
    if new.moderation_reason is distinct from old.moderation_reason
       or new.moderation_note is distinct from old.moderation_note
       or new.reviewed_at is distinct from old.reviewed_at then
      raise exception 'Seul un administrateur peut modifier le retour de modération.';
    end if;

    if new.status is distinct from old.status then
      if old.status in ('draft', 'pending_review', 'changes_requested', 'archived')
         and new.status in ('active', 'reserved', 'sold') then
        raise exception 'Seul un administrateur peut publier ou réactiver cette annonce.';
      end if;
      if old.status = 'archived' and new.status = 'pending_review' then
        raise exception 'Une annonce refusée ne peut pas être renvoyée en vérification.';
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

create index if not exists idx_listings_status_created on public.listings (status, created_at desc);
create index if not exists idx_listings_category on public.listings (category_id);
create index if not exists idx_listings_brand on public.listings (brand_id);
create index if not exists idx_listings_primary_material on public.listings (primary_material_id);
create index if not exists idx_listings_city on public.listings (city);
create index if not exists idx_listings_condition on public.listings (condition);
create index if not exists idx_listings_price on public.listings (price_mad);
create index if not exists idx_listings_seller on public.listings (seller_id);

-- ----------------------------------------------------------------------------
-- Row Level Security (RLS)
-- ----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.materials enable row level security;
alter table public.listings enable row level security;

-- Lecture publique des référentiels
drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read"
  on public.categories for select using (true);

drop policy if exists "brands_public_read" on public.brands;
create policy "brands_public_read"
  on public.brands for select using (true);

drop policy if exists "materials_public_read" on public.materials;
create policy "materials_public_read"
  on public.materials for select using (true);

-- Profils : lecture publique, écriture par le propriétaire uniquement
drop policy if exists "profiles_public_read" on public.profiles;
create policy "profiles_public_read"
  on public.profiles for select using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update using (auth.uid() = id);

-- Annonces : lecture publique des annonces actives/vendues/réservées + propres annonces du vendeur
drop policy if exists "listings_read_public_or_own" on public.listings;
create policy "listings_read_public_or_own"
  on public.listings for select
  using (status in ('active', 'reserved', 'sold') or auth.uid() = seller_id);

drop policy if exists "listings_insert_own" on public.listings;
create policy "listings_insert_own"
  on public.listings for insert
  with check (auth.uid() = seller_id);

drop policy if exists "listings_update_own" on public.listings;
create policy "listings_update_own"
  on public.listings for update
  using (auth.uid() = seller_id);

drop policy if exists "listings_delete_own" on public.listings;
create policy "listings_delete_own"
  on public.listings for delete
  using (auth.uid() = seller_id);

-- ----------------------------------------------------------------------------
-- Table : favorites (favoris liés au compte utilisateur)
-- ----------------------------------------------------------------------------

create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  listing_id uuid not null references public.listings (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, listing_id)
);

create index if not exists idx_favorites_user on public.favorites (user_id, created_at desc);

alter table public.favorites enable row level security;

drop policy if exists "favorites_read_own" on public.favorites;
create policy "favorites_read_own"
  on public.favorites for select using (auth.uid() = user_id);

drop policy if exists "favorites_insert_own" on public.favorites;
create policy "favorites_insert_own"
  on public.favorites for insert with check (auth.uid() = user_id);

drop policy if exists "favorites_delete_own" on public.favorites;
create policy "favorites_delete_own"
  on public.favorites for delete using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- Table : listing_reports (signalements d'annonces)
-- ----------------------------------------------------------------------------

create table if not exists public.listing_reports (
  id uuid primary key default gen_random_uuid(),
  listing_ref text not null check (char_length(trim(listing_ref)) > 0),
  reporter_id uuid references public.profiles (id) on delete set null,
  reason text not null check (char_length(trim(reason)) > 0),
  details text,
  status text not null default 'open' check (status in ('open', 'reviewed', 'resolved', 'dismissed')),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_listing_reports_status on public.listing_reports (status, created_at desc);

alter table public.listing_reports enable row level security;

drop policy if exists "listing_reports_public_insert" on public.listing_reports;
drop policy if exists "listing_reports_auth_insert" on public.listing_reports;
create policy "listing_reports_auth_insert"
  on public.listing_reports for insert
  to authenticated
  with check (auth.uid() = reporter_id);

-- ----------------------------------------------------------------------------
-- Table : city_waitlist (liste d'attente hors villes ouvertes)
-- ----------------------------------------------------------------------------

create table if not exists public.city_waitlist (
  id uuid primary key default gen_random_uuid(),
  city text not null check (char_length(trim(city)) > 0),
  whatsapp_number text not null check (char_length(trim(whatsapp_number)) >= 8),
  email text,
  created_at timestamptz not null default timezone('utc', now()),
  unique (city, whatsapp_number)
);

create index if not exists idx_city_waitlist_city on public.city_waitlist (city);

alter table public.city_waitlist enable row level security;

drop policy if exists "city_waitlist_public_insert" on public.city_waitlist;
create policy "city_waitlist_public_insert"
  on public.city_waitlist for insert
  with check (true);

-- ----------------------------------------------------------------------------
-- Table : sourcing_requests (demandes sur mesure Europe, budget >= 500 MAD)
-- ----------------------------------------------------------------------------

create table if not exists public.sourcing_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid references public.profiles (id) on delete set null,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  whatsapp_number text not null check (char_length(trim(whatsapp_number)) >= 8),
  city text not null check (char_length(trim(city)) > 0),
  department public.department_type not null default 'homme',
  brand_name text not null check (char_length(trim(brand_name)) >= 2),
  piece_description text not null check (char_length(trim(piece_description)) >= 3),
  material_slug text not null,
  size_label text not null check (char_length(trim(size_label)) > 0),
  budget_mad numeric(10, 2) not null check (budget_mad >= 500),
  notes text,
  status text not null default 'new'
    check (status in ('new', 'in_progress', 'sourced', 'closed')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_sourcing_requests_updated_at on public.sourcing_requests;
create trigger trg_sourcing_requests_updated_at
  before update on public.sourcing_requests
  for each row execute function public.handle_updated_at();

create index if not exists idx_sourcing_requests_status on public.sourcing_requests (status, created_at desc);

alter table public.sourcing_requests enable row level security;

drop policy if exists "sourcing_requests_public_insert" on public.sourcing_requests;
drop policy if exists "sourcing_requests_auth_insert" on public.sourcing_requests;
create policy "sourcing_requests_auth_insert"
  on public.sourcing_requests for insert
  to authenticated
  with check (auth.uid() = requester_id);

drop policy if exists "sourcing_requests_read_own" on public.sourcing_requests;
create policy "sourcing_requests_read_own"
  on public.sourcing_requests for select
  using (auth.uid() = requester_id);

-- ----------------------------------------------------------------------------
-- Seed minimal : matières
-- ----------------------------------------------------------------------------

insert into public.materials (slug, name, origin, is_noble, is_featured, sort_order, notes)
values
  ('coton', 'Coton', 'natural_plant', true, true, 1, 'Inclut coton biologique, coton pima et Sea Island.'),
  ('laine', 'Laine', 'natural_animal', true, true, 2, 'Inclut laine vierge, mérinos et lambswool.'),
  ('cachemire', 'Cachemire', 'natural_animal', true, true, 3, 'Photo de l''étiquette de composition requise.'),
  ('lin', 'Lin', 'natural_plant', true, true, 4, 'Fibre naturelle respirante adaptée au climat marocain.'),
  ('soie', 'Soie', 'natural_animal', true, true, 5, 'À ne pas confondre avec le satin synthétique.'),
  ('cuir', 'Cuir', 'natural_animal', true, true, 6, 'Inclut cuir lisse, pleine fleur et nubuck.'),
  ('daim', 'Daim', 'natural_animal', true, true, 7, 'Cuir velours retourné souple et résistant.'),
  ('flanelle', 'Flanelle', 'natural_animal', true, true, 8, 'Laine ou coton gratté, tombé chaud et mat.'),
  ('mohair', 'Mohair', 'natural_animal', true, false, 9, 'Fibre de chèvre angora.'),
  ('alpaga', 'Alpaga', 'natural_animal', true, false, 10, 'Fibre chaude et hypoallergénique.'),
  ('viscose', 'Viscose', 'artificial_cellulosic', false, false, 20, null),
  ('lyocell', 'Lyocell / Tencel', 'artificial_cellulosic', false, false, 21, null),
  ('polyester', 'Polyester', 'synthetic', false, false, 30, null),
  ('polyamide', 'Polyamide / Nylon', 'synthetic', false, false, 31, null),
  ('acrylique', 'Acrylique', 'synthetic', false, false, 32, null),
  ('elasthanne', 'Élasthanne / Spandex', 'synthetic', false, false, 33, null)
on conflict (slug) do nothing;

-- ----------------------------------------------------------------------------
-- Privilèges explicites (RLS applique ensuite les filtres par ligne)
-- ----------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;

-- Référentiels en lecture publique
grant select on public.categories, public.brands, public.materials to anon, authenticated;

-- Profils & annonces : lecture publique, écriture réservée aux utilisateurs connectés (filtrée par RLS)
grant select on public.profiles, public.listings to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant insert, update, delete on public.listings to authenticated;

-- Favoris : uniquement utilisateurs connectés (propres lignes via RLS)
grant select, insert, delete on public.favorites to authenticated;

-- Formulaires publics (dépôt anonyme ou connecté, lecture privée sauf propres demandes de sourcing)
grant insert on public.city_waitlist to anon, authenticated;
grant insert on public.listing_reports to authenticated;
grant insert on public.sourcing_requests to authenticated;
grant select on public.sourcing_requests to authenticated;

-- ----------------------------------------------------------------------------
-- Table séparée : sourcing_inventory (pièces personnelles du fondateur)
-- Volontairement isolée de `public.listings` pour ne JAMAIS apparaître
-- dans le catalogue réservé aux vendeurs au Maroc.
-- ----------------------------------------------------------------------------

create table if not exists public.sourcing_inventory (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  brand_name text not null,
  title text not null,
  condition_label text not null,
  meta_line text,
  size_line text not null,
  image_url text not null,
  price_mad numeric(10, 2),
  is_rare boolean not null default false,
  is_available boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_sourcing_inventory_updated_at on public.sourcing_inventory;
create trigger trg_sourcing_inventory_updated_at
  before update on public.sourcing_inventory
  for each row execute function public.handle_updated_at();

alter table public.sourcing_inventory enable row level security;

drop policy if exists "sourcing_inventory_public_read" on public.sourcing_inventory;
create policy "sourcing_inventory_public_read"
  on public.sourcing_inventory for select
  using (is_available = true);

grant select on public.sourcing_inventory to anon, authenticated;

-- ----------------------------------------------------------------------------
-- Table privée : user_events (signaux de personnalisation, loi 09-08)
-- ----------------------------------------------------------------------------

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

-- ----------------------------------------------------------------------------
-- Table privée : notifications (retours de modération vendeur in-app)
-- ----------------------------------------------------------------------------

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null check (type in ('listing_approved', 'listing_changes_requested', 'listing_rejected')),
  title text not null,
  body text not null,
  listing_id uuid references public.listings (id) on delete cascade,
  is_read boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_notifications_user_created
  on public.notifications (user_id, created_at desc);

alter table public.notifications enable row level security;

drop policy if exists "notifications_read_own" on public.notifications;
create policy "notifications_read_own"
  on public.notifications for select to authenticated using (auth.uid() = user_id);

drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own"
  on public.notifications for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, update on public.notifications to authenticated;
