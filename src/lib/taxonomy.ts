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

export const DEPARTMENTS: TaxonomyDepartment[] = rawTaxonomy.departments.map(
  (dept) => ({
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
  })
);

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

export const NOBLE_MATERIALS = rawTaxonomy.materials.noble;
export const OTHER_MATERIALS = rawTaxonomy.materials.other_natural_and_artificial;
export const SYNTHETIC_MATERIALS = rawTaxonomy.materials.synthetic;

export const ALL_MATERIALS = [
  ...NOBLE_MATERIALS,
  ...OTHER_MATERIALS,
  ...SYNTHETIC_MATERIALS,
];

export const FEATURED_NOBLE_SLUGS = new Set([
  "coton",
  "laine",
  "cachemire",
  "lin",
  "soie",
  "cuir",
]);

export const SIZE_FORMATS = rawTaxonomy.size_formats as Record<
  string,
  { label: string; values: string[] }
>;

export const ALL_CITIES_MOROCCO = rawTaxonomy.cities_morocco;

export const REQUIRED_LISTING_PHOTOS = rawTaxonomy.required_listing_photos;

export const FEATURED_BRANDS: BrandOption[] = [
  { slug: "loro-piana", name: "Loro Piana", tier: "luxury", featured: true },
  { slug: "zegna", name: "Zegna", tier: "luxury", featured: true },
  { slug: "burberry", name: "Burberry", tier: "luxury", featured: true },
  { slug: "brunello-cucinelli", name: "Brunello Cucinelli", tier: "luxury", featured: true },
  { slug: "max-mara", name: "Max Mara", tier: "luxury", featured: true },
  { slug: "j-m-weston", name: "J.M. Weston", tier: "luxury", featured: true },
  { slug: "gran-sasso", name: "Gran Sasso", tier: "designer", featured: true },
  { slug: "pal-zileri", name: "Pal Zileri", tier: "designer", featured: true },
  { slug: "canali", name: "Canali", tier: "designer" },
  { slug: "drakes", name: "Drake's", tier: "designer" },
  { slug: "paul-smith", name: "Paul Smith", tier: "designer" },
  { slug: "apc", name: "A.P.C.", tier: "designer" },
  { slug: "ralph-lauren", name: "Ralph Lauren", tier: "premium", featured: true },
  { slug: "brooks-brothers", name: "Brooks Brothers", tier: "premium", featured: true },
  { slug: "boggi-milano", name: "Boggi Milano", tier: "premium", featured: true },
  { slug: "barbour", name: "Barbour", tier: "premium", featured: true },
  { slug: "hugo-boss", name: "Hugo Boss", tier: "premium", featured: true },
  { slug: "lacoste", name: "Lacoste", tier: "premium", featured: true },
  { slug: "sandro", name: "Sandro", tier: "premium", featured: true },
  { slug: "maje", name: "Maje", tier: "premium", featured: true },
  { slug: "sezane", name: "Sézane", tier: "premium", featured: true },
  { slug: "eric-bompard", name: "Éric Bompard", tier: "premium", featured: true },
  { slug: "hackett-london", name: "Hackett London", tier: "premium" },
  { slug: "faconnable", name: "Façonnable", tier: "premium" },
  { slug: "bally", name: "Bally", tier: "premium" },
  { slug: "tod-s", name: "Tod's", tier: "premium" },
  { slug: "paraboot", name: "Paraboot", tier: "premium" },
  { slug: "massimo-dutti", name: "Massimo Dutti", tier: "contemporary", featured: true },
  { slug: "suitsupply", name: "Suitsupply", tier: "contemporary" },
  { slug: "cos", name: "COS", tier: "contemporary" },
];

export function formatMad(price: number): string {
  return new Intl.NumberFormat("fr-MA", {
    style: "decimal",
    maximumFractionDigits: 0,
  }).format(price) + " MAD";
}
