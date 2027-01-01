-- ============================================================================
-- Seconde Main Maroc — Seed idempotent du catalogue (categories + brands)
-- Positionnement MVP Phase 1 : Prêt-à-porter de marque authentique en
-- matières nobles. Les tenues traditionnelles (Caftans, Takchitas, Djellabas,
-- Jabadors) sont volontairement commentées pour la Phase 2.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Catégories racines (niveau 1)
-- ----------------------------------------------------------------------------
insert into public.categories (parent_id, department, slug, name, size_format, sort_order, is_active)
values
  (null, 'femme',   'femme-vetements',   'Vêtements',           'women_apparel',   10, true),
  (null, 'femme',   'femme-chaussures',  'Chaussures',          'women_shoes_eu',  20, true),
  (null, 'femme',   'femme-sacs',        'Sacs & maroquinerie', 'one_size',        30, true),
  (null, 'femme',   'femme-accessoires', 'Accessoires',         'one_size',        40, true),
  (null, 'homme',   'homme-vetements',   'Vêtements',           'men_apparel',     10, true),
  (null, 'homme',   'homme-chaussures',  'Chaussures',          'men_shoes_eu',    20, true),
  (null, 'homme',   'homme-sacs',        'Sacs & maroquinerie', 'one_size',        30, true),
  (null, 'homme',   'homme-accessoires', 'Accessoires',         'one_size',        40, true),
  (null, 'enfants', 'enfants-vetements', 'Vêtements',           'kids_age',        10, true),
  (null, 'enfants', 'enfants-chaussures','Chaussures',          'kids_shoes_eu',   20, true)
on conflict (slug) do update set
  name = excluded.name,
  size_format = excluded.size_format,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;

-- ----------------------------------------------------------------------------
-- 2. Sous-catégories Femme (niveau 2)
-- ----------------------------------------------------------------------------
insert into public.categories (parent_id, department, slug, name, size_format, sort_order, is_active)
select p.id, v.department::public.department_type, v.slug, v.name, v.size_format, v.sort_order, v.is_active
from (values
  ('femme-vetements',   'femme', 'femme-manteaux-vestes',    'Manteaux & vestes',         'women_apparel',  11, true),
  ('femme-vetements',   'femme', 'femme-costumes-blazers',   'Costumes & blazers',        'women_apparel',  12, true),
  ('femme-vetements',   'femme', 'femme-robes',              'Robes',                     'women_apparel',  13, true),
  ('femme-vetements',   'femme', 'femme-jupes',              'Jupes',                     'women_apparel',  14, true),
  ('femme-vetements',   'femme', 'femme-hauts-chemises',     'Hauts & chemises',          'women_apparel',  15, true),
  ('femme-vetements',   'femme', 'femme-pulls-gilets',       'Pulls & gilets',            'women_apparel',  16, true),
  ('femme-vetements',   'femme', 'femme-maille-cachemire',   'Maille & cachemire',        'women_apparel',  17, true),
  ('femme-vetements',   'femme', 'femme-pantalons-jeans',    'Pantalons & jeans',         'women_bottoms',  18, true),
  ('femme-vetements',   'femme', 'femme-combinaisons',       'Combinaisons',              'women_apparel',  19, true),
  -- PHASE 2 (désactivé au lancement MVP) :
  -- ('femme-vetements', 'femme', 'femme-tenues-ceremonie', 'Cérémonie & traditionnelles (Caftans, Takchitas)', 'women_apparel', 99, false),
  ('femme-chaussures',  'femme', 'femme-bottes-bottines',    'Bottes & bottines',         'women_shoes_eu', 21, true),
  ('femme-chaussures',  'femme', 'femme-escarpins-talons',   'Escarpins & talons',        'women_shoes_eu', 22, true),
  ('femme-chaussures',  'femme', 'femme-mocassins-derbies',  'Mocassins & derbies',       'women_shoes_eu', 23, true),
  ('femme-chaussures',  'femme', 'femme-ballerines',         'Ballerines',                'women_shoes_eu', 24, true),
  ('femme-chaussures',  'femme', 'femme-sandales-nu-pieds',  'Sandales & nu-pieds',       'women_shoes_eu', 25, true),
  ('femme-chaussures',  'femme', 'femme-mules-sabots',       'Mules & sabots',            'women_shoes_eu', 26, true),
  ('femme-chaussures',  'femme', 'femme-baskets-sneakers',   'Baskets & sneakers',        'women_shoes_eu', 27, true),
  ('femme-sacs',        'femme', 'femme-sacs-main',          'Sacs à main',               'one_size',       31, true),
  ('femme-sacs',        'femme', 'femme-sacs-bandouliere',   'Sacs bandoulière',          'one_size',       32, true),
  ('femme-sacs',        'femme', 'femme-cabas-totes',        'Cabas & totes',             'one_size',       33, true),
  ('femme-sacs',        'femme', 'femme-pochettes',          'Pochettes & sacs du soir',  'one_size',       34, true),
  ('femme-sacs',        'femme', 'femme-petite-maroquinerie','Portefeuilles & petite maroquinerie', 'one_size', 35, true),
  ('femme-accessoires', 'femme', 'femme-ceintures',          'Ceintures',                 'belts_cm',       41, true),
  ('femme-accessoires', 'femme', 'femme-echarpes-foulards',  'Écharpes & foulards',       'one_size',       42, true),
  ('femme-accessoires', 'femme', 'femme-lunettes-soleil',    'Lunettes de soleil',        'one_size',       43, true),
  ('femme-accessoires', 'femme', 'femme-gants',              'Gants',                     'one_size',       44, true)
) as v(parent_slug, department, slug, name, size_format, sort_order, is_active)
join public.categories p on p.slug = v.parent_slug
on conflict (slug) do update set
  parent_id = excluded.parent_id,
  name = excluded.name,
  size_format = excluded.size_format,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;

-- ----------------------------------------------------------------------------
-- 3. Sous-catégories Homme (niveau 2)
-- ----------------------------------------------------------------------------
insert into public.categories (parent_id, department, slug, name, size_format, sort_order, is_active)
select p.id, v.department::public.department_type, v.slug, v.name, v.size_format, v.sort_order, v.is_active
from (values
  ('homme-vetements',   'homme', 'homme-manteaux-vestes',    'Manteaux & vestes',         'men_apparel',      11, true),
  ('homme-vetements',   'homme', 'homme-costumes-blazers',   'Costumes & blazers',        'men_tailoring_eu', 12, true),
  ('homme-vetements',   'homme', 'homme-chemises',           'Chemises',                  'men_apparel',      13, true),
  ('homme-vetements',   'homme', 'homme-tshirts-polos',      'T-shirts & polos',          'men_apparel',      14, true),
  ('homme-vetements',   'homme', 'homme-pulls-gilets',       'Pulls & gilets',            'men_apparel',      15, true),
  ('homme-vetements',   'homme', 'homme-maille-cachemire',   'Maille & cachemire',        'men_apparel',      16, true),
  ('homme-vetements',   'homme', 'homme-pantalons-chinos',   'Pantalons & chinos',        'men_bottoms',      17, true),
  ('homme-vetements',   'homme', 'homme-jeans',              'Jeans',                     'men_bottoms',      18, true),
  ('homme-vetements',   'homme', 'homme-shorts',             'Shorts & bermudas',         'men_bottoms',      19, true),
  -- PHASE 2 (désactivé au lancement MVP) :
  -- ('homme-vetements', 'homme', 'homme-tenues-ceremonie', 'Cérémonie & traditionnelles (Djellabas, Jabadors)', 'men_apparel', 99, false),
  ('homme-chaussures',  'homme', 'homme-derbies-richelieus', 'Derbies & richelieus',      'men_shoes_eu',     21, true),
  ('homme-chaussures',  'homme', 'homme-mocassins',          'Mocassins',                 'men_shoes_eu',     22, true),
  ('homme-chaussures',  'homme', 'homme-bottines-boots',     'Bottines & boots',          'men_shoes_eu',     23, true),
  ('homme-chaussures',  'homme', 'homme-baskets-sneakers',   'Baskets & sneakers',        'men_shoes_eu',     24, true),
  ('homme-chaussures',  'homme', 'homme-sandales-espadrilles','Sandales & espadrilles',   'men_shoes_eu',     25, true),
  ('homme-sacs',        'homme', 'homme-sacoches-besaces',   'Sacoches & besaces',        'one_size',         31, true),
  ('homme-sacs',        'homme', 'homme-porte-documents',    'Porte-documents',           'one_size',         32, true),
  ('homme-sacs',        'homme', 'homme-sacs-voyage',        'Sacs de voyage & week-end', 'one_size',         33, true),
  ('homme-sacs',        'homme', 'homme-petite-maroquinerie','Portefeuilles & petite maroquinerie', 'one_size', 34, true),
  ('homme-accessoires', 'homme', 'homme-ceintures',          'Ceintures',                 'belts_cm',         41, true),
  ('homme-accessoires', 'homme', 'homme-echarpes-foulards',  'Écharpes & foulards',       'one_size',         42, true),
  ('homme-accessoires', 'homme', 'homme-cravates-pochettes', 'Cravates & pochettes',      'one_size',         43, true),
  ('homme-accessoires', 'homme', 'homme-lunettes-soleil',    'Lunettes de soleil',        'one_size',         44, true)
) as v(parent_slug, department, slug, name, size_format, sort_order, is_active)
join public.categories p on p.slug = v.parent_slug
on conflict (slug) do update set
  parent_id = excluded.parent_id,
  name = excluded.name,
  size_format = excluded.size_format,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;

-- ----------------------------------------------------------------------------
-- 3b. Sous-catégories Enfants (niveau 2)
-- ----------------------------------------------------------------------------
insert into public.categories (parent_id, department, slug, name, size_format, sort_order, is_active)
select p.id, v.department::public.department_type, v.slug, v.name, v.size_format, v.sort_order, v.is_active
from (values
  ('enfants-vetements',  'enfants', 'enfants-manteaux-vestes', 'Manteaux & vestes', 'kids_age',      11, true),
  ('enfants-vetements',  'enfants', 'enfants-pulls-gilets',    'Pulls & gilets',    'kids_age',      12, true),
  ('enfants-vetements',  'enfants', 'enfants-chemises-polos',  'Chemises & polos',  'kids_age',      13, true),
  ('enfants-vetements',  'enfants', 'enfants-pantalons-jeans', 'Pantalons & jeans', 'kids_age',      14, true),
  ('enfants-vetements',  'enfants', 'enfants-robes-jupes',     'Robes & jupes',     'kids_age',      15, true),
  ('enfants-chaussures', 'enfants', 'enfants-baskets',         'Baskets',           'kids_shoes_eu', 21, true),
  ('enfants-chaussures', 'enfants', 'enfants-boots',           'Bottines & boots',  'kids_shoes_eu', 22, true),
  ('enfants-chaussures', 'enfants', 'enfants-sandales',        'Sandales',          'kids_shoes_eu', 23, true)
) as v(parent_slug, department, slug, name, size_format, sort_order, is_active)
join public.categories p on p.slug = v.parent_slug
on conflict (slug) do update set
  parent_id = excluded.parent_id,
  name = excluded.name,
  size_format = excluded.size_format,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;

-- ----------------------------------------------------------------------------
-- 4. Marques classiques, tailleurs, premium & sport (idempotent)
-- ----------------------------------------------------------------------------
insert into public.brands (slug, name, tier, is_featured, is_verified)
values
  -- Luxe & Maisons patrimoniales
  ('loro-piana',        'Loro Piana',        'luxury',       true,  true),
  ('zegna',             'Zegna',             'luxury',       true,  true),
  ('burberry',          'Burberry',          'luxury',       true,  true),
  ('brunello-cucinelli','Brunello Cucinelli','luxury',       true,  true),
  ('ballantyne',        'Ballantyne',        'luxury',       false, true),
  ('max-mara',          'Max Mara',          'luxury',       true,  true),
  ('j-m-weston',        'J.M. Weston',       'luxury',       true,  true),
  ('john-lobb',         'John Lobb',         'luxury',       false, true),
  ('crockett-jones',    'Crockett & Jones',  'luxury',       false, true),
  -- Designer & Tailoring européen
  ('gran-sasso',        'Gran Sasso',        'designer',     true,  true),
  ('pal-zileri',        'Pal Zileri',        'designer',     true,  true),
  ('canali',            'Canali',            'designer',     false, true),
  ('corneliani',        'Corneliani',        'designer',     false, true),
  ('paul-smith',        'Paul Smith',        'designer',     false, true),
  ('apc',               'A.P.C.',            'designer',     false, true),
  ('drakes',            'Drake''s',          'designer',     false, true),
  -- Premium & Classiques intemporels
  ('ralph-lauren',      'Polo Ralph Lauren', 'premium',      true,  true),
  ('brooks-brothers',   'Brooks Brothers',   'premium',      true,  true),
  ('boggi-milano',      'Boggi Milano',      'premium',      true,  true),
  ('barbour',           'Barbour',           'premium',      true,  true),
  ('hugo-boss',         'Hugo Boss',         'premium',      true,  true),
  ('lacoste',           'Lacoste',           'premium',      true,  true),
  ('levis',             'Levi''s',           'premium',      true,  true),
  ('ba-sh',             'ba&sh',             'premium',      true,  true),
  ('sandro',            'Sandro',            'premium',      true,  true),
  ('maje',              'Maje',              'premium',      true,  true),
  ('sezane',            'Sézane',            'premium',      true,  true),
  ('eric-bompard',      'Éric Bompard',      'premium',      true,  true),
  ('johnstons-of-elgin','Johnstons of Elgin','premium',      false, true),
  ('hackett-london',    'Hackett London',    'premium',      false, true),
  ('faconnable',        'Façonnable',        'premium',      false, true),
  ('gant',              'Gant',              'premium',      false, true),
  ('the-kooples',       'The Kooples',       'premium',      false, true),
  ('claudie-pierlot',   'Claudie Pierlot',   'premium',      false, true),
  ('gerard-darel',      'Gérard Darel',      'premium',      true,  true),
  ('bally',             'Bally',             'premium',      false, true),
  ('tod-s',             'Tod''s',            'premium',      false, true),
  ('paraboot',          'Paraboot',          'premium',      false, true),
  -- Sport & Contemporain recherchés
  ('nike',              'Nike',              'premium',      true,  true),
  ('jordan',            'Jordan',            'premium',      false, true),
  ('on',                'On',                'premium',      true,  true),
  ('new-balance',       'New Balance',       'contemporary', true,  true),
  ('under-armour',      'Under Armour',      'contemporary', true,  true),
  ('gymshark',          'Gymshark',          'contemporary', false, true),
  ('vans',              'Vans',              'contemporary', false, true),
  ('fred-perry',        'Fred Perry',        'premium',      false, true),
  ('salomon',           'Salomon',           'premium',      false, true),
  ('adidas',            'Adidas',            'contemporary', false, true),
  ('asics',             'Asics',             'contemporary', false, true),
  ('the-north-face',    'The North Face',    'contemporary', false, true),
  ('carhartt',          'Carhartt',          'contemporary', false, true),
  ('tommy-hilfiger',    'Tommy Hilfiger',    'contemporary', false, true),
  ('uniqlo',            'Uniqlo',            'contemporary', true,  true),
  ('zara',              'Zara',              'contemporary', true,  true),
  ('mango',             'Mango',             'contemporary', false, true),
  ('massimo-dutti',     'Massimo Dutti',     'contemporary', true,  true),
  ('cos',               'COS',               'contemporary', false, true),
  ('arket',             'ARKET',             'contemporary', false, true),
  ('suitsupply',        'Suitsupply',        'contemporary', false, true),
  ('charles-tyrwhitt',  'Charles Tyrwhitt',  'contemporary', false, true)
on conflict (slug) do update set
  name = excluded.name,
  tier = excluded.tier,
  is_featured = excluded.is_featured,
  is_verified = excluded.is_verified;
