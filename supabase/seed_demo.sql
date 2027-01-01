-- ============================================================================
-- Seconde Main Maroc — Jeu de données de DÉMONSTRATION (séparé)
-- À exécuter APRÈS schema.sql, storage.sql et seed_catalog.sql.
--
-- NETTOYAGE EN 1 COMMANDE AVANT MISE EN LIGNE RÉELLE :
--   delete from public.listings where title like '[DEMO]%' or description like '%[DEMO_SEED]%';
--   -- (ou avec les UUIDs préfixés '00000000-de00-4000-8000-') :
--   delete from public.listings where id::text like '00000000-de00-%';
--   delete from public.profiles where id::text like '00000000-de00-%';
--   delete from auth.users      where id::text like '00000000-de00-%';
-- ============================================================================

-- 1. Vendeurs de démonstration (auth.users + profiles)
insert into auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
values
  ('00000000-de00-4000-8000-000000000001', 'karim.demo@mizan.local', '{"full_name":"Karim B."}', 'authenticated', 'authenticated', now(), now()),
  ('00000000-de00-4000-8000-000000000002', 'salma.demo@mizan.local', '{"full_name":"Salma T."}', 'authenticated', 'authenticated', now(), now())
on conflict (id) do nothing;

insert into public.profiles (id, username, full_name, city, phone_number, is_verified, bio)
values
  ('00000000-de00-4000-8000-000000000001', 'karim_casablanca', 'Karim B.', 'Casablanca', '+212600000001', true, 'Collectionneur de tailoring italien et maille écossaise. Remise en main propre à Anfa / Racine.'),
  ('00000000-de00-4000-8000-000000000002', 'salma_rabat',      'Salma T.', 'Rabat',      '+212600000002', true, 'Garde-robe épurée en matières naturelles : cachemire, soie, lin et cuir. Rabat Agdal / Souissi.')
on conflict (id) do nothing;

-- 2. Annonces de démonstration (toutes respectent la règle des 3 photos distinctes)
insert into public.listings (
  id, seller_id, category_id, brand_id, primary_material_id, secondary_material_id,
  title, description, condition, size_label, measurements, color, composition_percentage,
  price_mad, currency, city,
  photo_front_url, photo_brand_tag_url, photo_composition_tag_url,
  status
)
select
  v.id::uuid,
  v.seller_id::uuid,
  c.id,
  b.id,
  m1.id,
  m2.id,
  v.title,
  v.description,
  v.condition::public.item_condition,
  v.size_label,
  v.measurements,
  v.color,
  v.comp_pct,
  v.price_mad,
  'MAD',
  v.city,
  v.photo_front,
  v.photo_brand,
  v.photo_comp,
  'active'::public.listing_status
from (values
  (
    '00000000-de00-4000-8000-000000000101',
    '00000000-de00-4000-8000-000000000001',
    'homme-manteaux-vestes', 'loro-piana', 'cachemire', 'laine',
    'Manteau droit camel double-face',
    'Manteau d''une douceur remarquable en cachemire double-face, boutons en corne véritable. Porté une saison, nettoyé au pressing spécialisé. [DEMO_SEED]',
    'very_good', '50', 'Épaules 46 cm · Poitrine 55 cm · Longueur 102 cm', 'Camel', 100,
    4800.00, 'Casablanca',
    '/images/hero-editorial.webp',
    '/images/texture-cachemire.webp?slot=brand&id=101',
    '/images/texture-cachemire.webp?slot=comp&id=101'
  ),
  (
    '00000000-de00-4000-8000-000000000102',
    '00000000-de00-4000-8000-000000000001',
    'homme-costumes-blazers', 'boggi-milano', 'laine', 'soie',
    'Blazer croisé flanelle gris anthracite',
    'Blazer non-structuré confectionné en Italie en laine vierge Vitale Barberis Canonico. Doublure demi-dos respirante idéale pour Casablanca. [DEMO_SEED]',
    'very_good', '48', 'Épaules 44,5 cm · Poitrine 52 cm · Longueur 74 cm', 'Gris anthracite', 100,
    1850.00, 'Casablanca',
    '/images/sourcing-europe.webp',
    '/images/texture-laine.webp?slot=brand&id=102',
    '/images/texture-laine.webp?slot=comp&id=102'
  ),
  (
    '00000000-de00-4000-8000-000000000103',
    '00000000-de00-4000-8000-000000000001',
    'homme-chemises', 'brooks-brothers', 'coton', null,
    'Chemise Oxford bouton-down bleu ciel',
    'Coupe classique coupe droite, coton Oxford épais à tissage serré, boutons en nacre. Parfaite tenue du col sans cravate. [DEMO_SEED]',
    'new_without_tags', 'M', 'Épaules 45 cm · Poitrine 54 cm · Manche 64 cm', 'Bleu ciel', 100,
    620.00, 'Rabat',
    '/images/texture-oxford.webp',
    '/images/texture-oxford.webp?slot=brand&id=103',
    '/images/texture-oxford.webp?slot=comp&id=103'
  ),
  (
    '00000000-de00-4000-8000-000000000104',
    '00000000-de00-4000-8000-000000000002',
    'femme-maille-cachemire', 'eric-bompard', 'cachemire', null,
    'Pull col rond cachemire 2 fils avoine',
    'Maille iconique ultra-douce coloris avoine naturel. Aucun boulochage, conservé à plat dans sa housse en coton. [DEMO_SEED]',
    'very_good', 'S / 36 / 8', 'Poitrine 46 cm · Longueur 59 cm · Manche 60 cm', 'Avoine / Écru', 100,
    1450.00, 'Rabat',
    '/images/texture-cachemire.webp',
    '/images/texture-cachemire.webp?slot=brand&id=104',
    '/images/texture-cachemire.webp?slot=comp&id=104'
  ),
  (
    '00000000-de00-4000-8000-000000000105',
    '00000000-de00-4000-8000-000000000002',
    'femme-hauts-chemises', 'sezane', 'lin', 'coton',
    'Chemise fluide lin lourd sable naturel',
    'Pièce estivale par excellence en lin belge au beau tombé, boutons en bois mat. Idéale pour le climat marocain. [DEMO_SEED]',
    'new_with_tags', 'M / 38 / 10', 'Épaules 40 cm · Poitrine 50 cm · Longueur 65 cm', 'Sable', 100,
    780.00, 'Casablanca',
    '/images/texture-lin.webp',
    '/images/texture-lin.webp?slot=brand&id=105',
    '/images/texture-lin.webp?slot=comp&id=105'
  ),
  (
    '00000000-de00-4000-8000-000000000106',
    '00000000-de00-4000-8000-000000000001',
    'homme-pantalons-chinos', 'gran-sasso', 'laine', 'cachemire',
    'Pantalon à pinces laine vierge froide',
    'Tombé impeccable en laine froide respirante, patte de serrage latérale et revers 4 cm. État irréprochable. [DEMO_SEED]',
    'very_good', 'W32 / FR 42', 'Taille 41 cm · Longueur totale 101 cm · Bas 19 cm', 'Gris moyen', 95,
    1290.00, 'Casablanca',
    '/images/texture-laine.webp',
    '/images/texture-laine.webp?slot=brand&id=106',
    '/images/texture-laine.webp?slot=comp&id=106'
  )
) as v(id, seller_id, cat_slug, brand_slug, m1_slug, m2_slug, title, description, condition, size_label, measurements, color, comp_pct, price_mad, city, photo_front, photo_brand, photo_comp)
join public.categories c on c.slug = v.cat_slug
left join public.brands b on b.slug = v.brand_slug
join public.materials m1 on m1.slug = v.m1_slug
left join public.materials m2 on m2.slug = v.m2_slug
on conflict (id) do nothing;
