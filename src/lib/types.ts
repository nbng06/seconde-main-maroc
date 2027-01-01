export type DepartmentSlug = "femme" | "homme" | "enfants";

export type ConditionCode =
  | "new_with_tags"
  | "new_without_tags"
  | "very_good"
  | "good"
  | "satisfactory";

export type TransactionMode =
  | "Remise en main propre"
  | "Envoi possible"
  | "Main propre ou envoi";

export interface CompositionEntry {
  slug: string;
  name: string;
  pct: number | null;
}

export type ListingStatus =
  | "draft"
  | "pending_review"
  | "changes_requested"
  | "active"
  | "reserved"
  | "sold"
  | "archived";

export interface ListingRecord {
  id: string;
  seller_slug: string;
  seller_name: string;
  seller_age: number;
  seller_city: string;
  seller_whatsapp: string;
  seller_transaction_modes: TransactionMode;
  seller_verified: boolean;
  department: DepartmentSlug;
  category_slug: string;
  category_name: string;
  subcategory_slug: string;
  subcategory_name: string;
  brand_slug: string;
  brand_name: string;
  primary_material_slug: string;
  primary_material_name: string;
  secondary_material_slug?: string | null;
  secondary_material_name?: string | null;
  composition_percentage?: number | null;
  composition_details?: CompositionEntry[];
  is_noble_material: boolean;
  title: string;
  description: string;
  condition: ConditionCode;
  size_label: string;
  measurements: string;
  color: string;
  price_mad: number;
  city: string;
  photo_front_url: string;
  photo_brand_tag_url: string;
  photo_composition_tag_url: string;
  status?: ListingStatus;
  moderation_reason?: string | null;
  moderation_note?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  is_demo?: boolean;
}

export interface BrandOption {
  slug: string;
  name: string;
  tier: "luxury" | "designer" | "premium" | "contemporary";
  featured?: boolean;
}
