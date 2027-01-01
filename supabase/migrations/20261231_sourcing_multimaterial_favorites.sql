-- ============================================================================
-- Migration Sahla — 2026-12-31
-- 1. Ajoute `composition_details` (jsonb) sur `public.listings` pour les
--    mélanges multi-matières (ex. [{"slug":"laine","name":"Laine","pct":70},{"slug":"cachemire","name":"Cachemire","pct":30}]).
-- 2. Crée la table dédiée `public.sourcing_inventory` pour isoler
--    définitivement le stock personnel Sourcing du catalogue vendeurs Maroc.
-- 3. Ajoute la marque Ballantyne au référentiel `public.brands`.
--
-- À exécuter une seule fois dans Supabase → SQL Editor (script idempotent).
-- ============================================================================

-- 1. Mélanges multi-matières sur `public.listings`
alter table public.listings
  add column if not exists composition_details jsonb not null default '[]'::jsonb;

create index if not exists idx_listings_composition_details
  on public.listings using gin (composition_details);

-- 2. Table séparée pour le stock personnel Sourcing (jamais exposé dans `/catalogue`)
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

-- 3. Seed des 7 pièces actuellement photographiées dans Sourcing
insert into public.sourcing_inventory (slug, brand_name, title, condition_label, meta_line, size_line, image_url, is_rare, is_available, sort_order)
values
  ('pal-zileri-loro-piana', 'Pal Zileri', 'Manteau camel — Tissu Loro Piana', 'Excellent état', '100 % laine · Pièce rare', 'Taille M · Mesures sur demande', '/images/sourcing-pal-zileri.webp', true, true, 1),
  ('on-cloudsurfer-max', 'On', 'Cloudsurfer Max blanche', 'Excellent état', 'Avec boîte d’origine', 'Taille 43', '/images/sourcing-on-cloudsurfer.webp', false, true, 2),
  ('rl-cashmere-half-zip', 'Polo by Ralph Lauren', 'Pull demi-zip marine', 'Très bon état', '100 % cachemire · Fil italien', 'Taille M · Mesures sur demande', '/images/sourcing-rl-cashmere-zip.webp', false, true, 3),
  ('ballantyne-crew-grey', 'Ballantyne', 'Pull col rond gris chiné', 'Très bon état', '70 % laine, 30 % cachemire', 'Mesures sur demande', '/images/sourcing-ballantyne-crew.webp', false, true, 4),
  ('hugo-boss-trousers', 'Hugo Boss', 'Pantalon à pinces gris anthracite', 'Très bon état', '100 % laine vierge', 'Taille 42 · Mesures sur demande', '/images/sourcing-boss-trousers.webp', false, true, 5),
  ('ralph-lauren-white-shirt', 'Ralph Lauren', 'Chemise blanche bouton-down', 'Très bon état', '100 % coton · Non-Iron', 'Taille M (39) · Mesures sur demande', '/images/sourcing-rl-white-shirt.webp', false, true, 6),
  ('polo-rl-performance-zip', 'Polo Ralph Lauren', 'Veste zippée à capuche grise', 'Très bon état', '58 % polyester, 42 % coton', 'Taille L · Mesures sur demande', '/images/sourcing-rl-performance-hoodie.webp', false, true, 7)
on conflict (slug) do update set
  brand_name = excluded.brand_name,
  title = excluded.title,
  condition_label = excluded.condition_label,
  meta_line = excluded.meta_line,
  size_line = excluded.size_line,
  image_url = excluded.image_url,
  is_rare = excluded.is_rare,
  is_available = excluded.is_available,
  sort_order = excluded.sort_order;

-- 4. Marque Ballantyne ajoutée au catalogue vendeurs
insert into public.brands (slug, name, tier, is_featured, is_verified)
values ('ballantyne', 'Ballantyne', 'luxury', false, true)
on conflict (slug) do nothing;
