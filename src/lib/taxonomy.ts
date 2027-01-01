import rawTaxonomy from "@docs/taxonomy.json";
import type { BrandOption, ConditionCode, DepartmentSlug } from "./types";

/**
 * Villes ouvertes au lancement du MVP.
 * Toute autre ville du Maroc déclenche le formulaire de liste d'attente (`city_waitlist`).
 */
export const OPEN_CITIES = ["Casablanca", "Rabat"] as const;

export function isCityOpen(city: string): boolean {
  return (OPEN_CITIES as readonly string[]).includes(city);
}

/**
 * Phase 1 (MVP) : le prêt-à-porter traditionnel (Caftans, Takchitas, Djellabas, Jabadors)
 * est volontairement désactivé pour préserver la clarté du positionnement.
 * À réactiver en Phase 2 en vidant ce tableau.
 */
const PHASE_2_EXCLUDED_SUBCATEGORIES = [
  "femme-tenues-ceremonie",
  "homme-tenues-ceremonie",
];

export interface TaxonomySubcategory {
  slug: string;
  name: string;
  size_format: string;
}

export interface TaxonomyCategory {
  slug: string;
  name: string;
  size_format: string;
  sort_order: number;
  subcategories: TaxonomySubcategory[];
}

export interface TaxonomyDepartment {
  slug: DepartmentSlug;
  name: string;
  sort_order: number;
  categories: TaxonomyCategory[];
}

const ENFANTS_DEPARTMENT: TaxonomyDepartment = {
  slug: "enfants",
  name: "Enfants",
  sort_order: 3,
  categories: [
    {
      slug: "enfants-vetements",
      name: "Vêtements",
      size_format: "kids_age",
      sort_order: 1,
      subcategories: [
        { slug: "enfants-manteaux-vestes", name: "Manteaux & vestes", size_format: "kids_age" },
        { slug: "enfants-pulls-gilets", name: "Pulls & gilets", size_format: "kids_age" },
        { slug: "enfants-chemises-polos", name: "Chemises & polos", size_format: "kids_age" },
        { slug: "enfants-pantalons-jeans", name: "Pantalons & jeans", size_format: "kids_age" },
        { slug: "enfants-robes-jupes", name: "Robes & jupes", size_format: "kids_age" },
      ],
    },
    {
      slug: "enfants-chaussures",
      name: "Chaussures",
      size_format: "kids_shoes_eu",
      sort_order: 2,
      subcategories: [
        { slug: "enfants-baskets", name: "Baskets", size_format: "kids_shoes_eu" },
        { slug: "enfants-boots", name: "Bottines & boots", size_format: "kids_shoes_eu" },
        { slug: "enfants-sandales", name: "Sandales", size_format: "kids_shoes_eu" },
      ],
    },
  ],
};

export const DEPARTMENTS: TaxonomyDepartment[] = [
  ...rawTaxonomy.departments.map((dept) => ({
    slug: dept.slug as DepartmentSlug,
    name: dept.name,
    sort_order: dept.sort_order,
    categories: dept.categories.map((cat) => ({
      slug: cat.slug,
      name: cat.name,
      size_format: cat.size_format,
      sort_order: cat.sort_order,
      subcategories: cat.subcategories.filter(
        (sub) => !PHASE_2_EXCLUDED_SUBCATEGORIES.includes(sub.slug)
      ),
    })),
  })),
  ENFANTS_DEPARTMENT,
];

export const CONDITIONS = rawTaxonomy.conditions as Array<{
  code: ConditionCode;
  vinted_status_id: number;
  label: string;
  description: string;
  sort_order: number;
}>;

export const CONDITION_MAP: Record<ConditionCode, { label: string; description: string }> =
  CONDITIONS.reduce(
    (acc, c) => {
      acc[c.code] = { label: c.label, description: c.description };
      return acc;
    },
    {} as Record<ConditionCode, { label: string; description: string }>
  );

const EXTRA_NOBLE_MATERIALS = [
  {
    slug: "daim",
    name: "Daim",
    origin: "natural_animal",
    is_noble: true,
    is_featured: true,
    notes: "Cuir velours retourné souple et résistant.",
  },
  {
    slug: "flanelle",
    name: "Flanelle",
    origin: "natural_animal",
    is_noble: true,
    is_featured: true,
    notes: "Laine ou coton gratté, tombé chaud et mat.",
  },
];

export const NOBLE_MATERIALS = [
  ...rawTaxonomy.materials.noble,
  ...EXTRA_NOBLE_MATERIALS,
].sort((a, b) => a.name.localeCompare(b.name, "fr"));

export const OTHER_MATERIALS = [...rawTaxonomy.materials.other_natural_and_artificial].sort(
  (a, b) => a.name.localeCompare(b.name, "fr")
);
export const SYNTHETIC_MATERIALS = [...rawTaxonomy.materials.synthetic].sort(
  (a, b) => a.name.localeCompare(b.name, "fr")
);

export const ALL_MATERIALS = [
  ...NOBLE_MATERIALS,
  ...OTHER_MATERIALS,
  ...SYNTHETIC_MATERIALS,
];

export const FEATURED_NOBLE_SLUGS = new Set([
  "cachemire",
  "coton",
  "cuir",
  "daim",
  "flanelle",
  "laine",
  "lin",
]);

export const SIZE_FORMATS: Record<string, { label: string; values: string[] }> = {
  ...(rawTaxonomy.size_formats as Record<string, { label: string; values: string[] }>),
  kids_age: {
    label: "Taille Enfant (âge / cm)",
    values: [
      "2 ans / 92 cm",
      "3 ans / 98 cm",
      "4 ans / 104 cm",
      "6 ans / 116 cm",
      "8 ans / 128 cm",
      "10 ans / 140 cm",
      "12 ans / 152 cm",
      "14 ans / 164 cm",
      "16 ans / 176 cm",
    ],
  },
  kids_shoes_eu: {
    label: "Pointure Enfant (EU)",
    values: ["22", "24", "26", "28", "30", "32", "34", "35", "36", "37", "38"],
  },
};

export const ALL_CITIES_MOROCCO = [...rawTaxonomy.cities_morocco].sort((a, b) =>
  a.localeCompare(b, "fr")
);

export const REQUIRED_LISTING_PHOTOS = rawTaxonomy.required_listing_photos;

export const COLORS = [
  "Beige / Écru",
  "Blanc",
  "Bleu ciel",
  "Bleu marine",
  "Bordeaux",
  "Camel / Marron",
  "Gris",
  "Multicolore",
  "Noir",
  "Rose",
  "Vert",
].sort((a, b) => a.localeCompare(b, "fr"));

export const FEATURED_BRANDS: BrandOption[] = [
  { slug: "adidas", name: "Adidas", tier: "contemporary" },
  { slug: "asics", name: "Asics", tier: "contemporary" },
  { slug: "ba-sh", name: "ba&sh", tier: "premium" },
  { slug: "ballantyne", name: "Ballantyne", tier: "luxury" },
  { slug: "bally", name: "Bally", tier: "premium" },
  { slug: "barbour", name: "Barbour", tier: "premium" },
  { slug: "boggi-milano", name: "Boggi Milano", tier: "premium" },
  { slug: "brooks-brothers", name: "Brooks Brothers", tier: "premium" },
  { slug: "brunello-cucinelli", name: "Brunello Cucinelli", tier: "luxury" },
  { slug: "burberry", name: "Burberry", tier: "luxury" },
  { slug: "carhartt", name: "Carhartt", tier: "contemporary" },
  { slug: "claudie-pierlot", name: "Claudie Pierlot", tier: "premium" },
  { slug: "cos", name: "COS", tier: "contemporary" },
  { slug: "eric-bompard", name: "Éric Bompard", tier: "premium" },
  { slug: "fred-perry", name: "Fred Perry", tier: "premium" },
  { slug: "gerard-darel", name: "Gérard Darel", tier: "premium", featured: true },
  { slug: "gran-sasso", name: "Gran Sasso", tier: "designer" },
  { slug: "gymshark", name: "Gymshark", tier: "contemporary" },
  { slug: "hugo-boss", name: "Hugo Boss", tier: "premium", featured: true },
  { slug: "j-m-weston", name: "J.M. Weston", tier: "luxury" },
  { slug: "jordan", name: "Jordan", tier: "premium" },
  { slug: "lacoste", name: "Lacoste", tier: "premium" },
  { slug: "levis", name: "Levi's", tier: "premium", featured: true },
  { slug: "loro-piana", name: "Loro Piana", tier: "luxury" },
  { slug: "maje", name: "Maje", tier: "premium", featured: true },
  { slug: "mango", name: "Mango", tier: "contemporary" },
  { slug: "massimo-dutti", name: "Massimo Dutti", tier: "contemporary" },
  { slug: "max-mara", name: "Max Mara", tier: "luxury", featured: true },
  { slug: "new-balance", name: "New Balance", tier: "contemporary", featured: true },
  { slug: "nike", name: "Nike", tier: "premium", featured: true },
  { slug: "on", name: "On", tier: "premium", featured: true },
  { slug: "pal-zileri", name: "Pal Zileri", tier: "designer" },
  { slug: "paraboot", name: "Paraboot", tier: "premium" },
  { slug: "ralph-lauren", name: "Polo Ralph Lauren", tier: "premium", featured: true },
  { slug: "salomon", name: "Salomon", tier: "premium" },
  { slug: "sandro", name: "Sandro", tier: "premium" },
  { slug: "sezane", name: "Sézane", tier: "premium" },
  { slug: "the-north-face", name: "The North Face", tier: "contemporary" },
  { slug: "tod-s", name: "Tod's", tier: "premium" },
  { slug: "tommy-hilfiger", name: "Tommy Hilfiger", tier: "contemporary" },
  { slug: "under-armour", name: "Under Armour", tier: "contemporary", featured: true },
  { slug: "uniqlo", name: "Uniqlo", tier: "contemporary", featured: true },
  { slug: "vans", name: "Vans", tier: "contemporary" },
  { slug: "zara", name: "Zara", tier: "contemporary", featured: true },
  { slug: "zegna", name: "Zegna", tier: "luxury" },
].sort((a, b) => a.name.localeCompare(b.name, "fr")) as BrandOption[];

export function formatMad(price: number): string {
  return new Intl.NumberFormat("fr-MA", {
    style: "decimal",
    maximumFractionDigits: 0,
  }).format(price) + " MAD";
}
