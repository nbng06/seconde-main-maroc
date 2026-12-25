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
    create type public.department_type as enum ('femme', 'homme');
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
  is_verified boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

create index if not exists idx_profiles_city on public.profiles (city);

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

  price_mad numeric(10, 2) not null check (price_mad > 0),
  currency text not null default 'MAD' check (currency = 'MAD'),
  city text not null check (char_length(trim(city)) > 0),

  -- 3 emplacements photos obligatoires et distincts
  photo_front_url text not null check (char_length(trim(photo_front_url)) > 0),
  photo_brand_tag_url text not null check (char_length(trim(photo_brand_tag_url)) > 0),
  photo_composition_tag_url text not null check (char_length(trim(photo_composition_tag_url)) > 0),
  extra_photo_urls text[] not null default '{}',

  status public.listing_status not null default 'pending_review',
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
create policy "categories_public_read"
  on public.categories for select using (true);

create policy "brands_public_read"
  on public.brands for select using (true);

create policy "materials_public_read"
  on public.materials for select using (true);

-- Profils : lecture publique, écriture par le propriétaire uniquement
create policy "profiles_public_read"
  on public.profiles for select using (true);

create policy "profiles_insert_own"
  on public.profiles for insert with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update using (auth.uid() = id);

-- Annonces : lecture publique des annonces actives/vendues/réservées + propres annonces du vendeur
create policy "listings_read_public_or_own"
  on public.listings for select
  using (status in ('active', 'reserved', 'sold') or auth.uid() = seller_id);

create policy "listings_insert_own"
  on public.listings for insert
  with check (auth.uid() = seller_id);

create policy "listings_update_own"
  on public.listings for update
  using (auth.uid() = seller_id);

create policy "listings_delete_own"
  on public.listings for delete
  using (auth.uid() = seller_id);

-- ----------------------------------------------------------------------------
-- Table : city_waitlist (liste d'attente hors Casablanca / Rabat)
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

create policy "sourcing_requests_public_insert"
  on public.sourcing_requests for insert
  with check (true);

create policy "sourcing_requests_read_own"
  on public.sourcing_requests for select
  using (auth.uid() = requester_id);

-- ----------------------------------------------------------------------------
-- Seed minimal : matières nobles mises en avant
-- ----------------------------------------------------------------------------

insert into public.materials (slug, name, origin, is_noble, is_featured, sort_order, notes)
values
  ('coton', 'Coton', 'natural_plant', true, true, 1, 'Inclut coton biologique, coton pima et Sea Island.'),
  ('laine', 'Laine', 'natural_animal', true, true, 2, 'Inclut laine vierge, mérinos et lambswool.'),
  ('cachemire', 'Cachemire', 'natural_animal', true, true, 3, 'Photo de l''étiquette de composition requise.'),
  ('lin', 'Lin', 'natural_plant', true, true, 4, 'Fibre naturelle respirante adaptée au climat marocain.'),
  ('soie', 'Soie', 'natural_animal', true, true, 5, 'À ne pas confondre avec le satin synthétique.'),
  ('cuir', 'Cuir', 'natural_animal', true, true, 6, 'Inclut cuir lisse, pleine fleur, daim et nubuck.'),
  ('mohair', 'Mohair', 'natural_animal', true, false, 7, 'Fibre de chèvre angora.'),
  ('alpaga', 'Alpaga', 'natural_animal', true, false, 8, 'Fibre chaude et hypoallergénique.'),
  ('viscose', 'Viscose', 'artificial_cellulosic', false, false, 20, null),
  ('lyocell', 'Lyocell / Tencel', 'artificial_cellulosic', false, false, 21, null),
  ('polyester', 'Polyester', 'synthetic', false, false, 30, null),
  ('polyamide', 'Polyamide / Nylon', 'synthetic', false, false, 31, null),
  ('acrylique', 'Acrylique', 'synthetic', false, false, 32, null),
  ('elasthanne', 'Élasthanne / Spandex', 'synthetic', false, false, 33, null)
on conflict (slug) do nothing;
