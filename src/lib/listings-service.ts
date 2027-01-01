import { getSupabaseClient } from "@/lib/supabase/client";
import type {
  CompositionEntry,
  ConditionCode,
  DepartmentSlug,
  ListingRecord,
  ListingStatus,
  TransactionMode,
} from "@/lib/types";

interface RawSupabaseListing {
  id: string;
  seller_id: string;
  title: string;
  description: string;
  condition: ConditionCode;
  size_label: string;
  measurements: string | null;
  color: string | null;
  composition_percentage: number | null;
  composition_details?: CompositionEntry[] | null;
  price_mad: number | string;
  city: string;
  photo_front_url: string;
  photo_brand_tag_url: string;
  photo_composition_tag_url: string;
  status: ListingStatus;
  moderation_reason?: string | null;
  moderation_note?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  profiles?: {
    username?: string | null;
    full_name?: string | null;
    age?: number | null;
    city?: string | null;
    phone_number?: string | null;
    transaction_mode?: "hand_delivery" | "shipping" | "both" | null;
    is_verified?: boolean | null;
  } | null;
  categories?: {
    slug?: string | null;
    name?: string | null;
    department?: DepartmentSlug | null;
  } | null;
  brands?: {
    slug?: string | null;
    name?: string | null;
  } | null;
  primary_material?: {
    slug?: string | null;
    name?: string | null;
    is_noble?: boolean | null;
  } | null;
  secondary_material?: {
    slug?: string | null;
    name?: string | null;
  } | null;
}

function mapTransactionMode(mode?: string | null): TransactionMode {
  if (mode === "hand_delivery") return "Remise en main propre";
  if (mode === "shipping") return "Envoi possible";
  return "Main propre ou envoi";
}

function mapRow(row: RawSupabaseListing): ListingRecord {
  const details = Array.isArray(row.composition_details)
    ? row.composition_details
    : [];

  return {
    id: row.id,
    seller_slug: row.profiles?.username || row.seller_id,
    seller_name: row.profiles?.full_name || row.profiles?.username || "Vendeur Sahla",
    seller_age: row.profiles?.age ?? 0,
    seller_city: row.profiles?.city || row.city,
    seller_whatsapp: row.profiles?.phone_number || "",
    seller_transaction_modes: mapTransactionMode(row.profiles?.transaction_mode),
    seller_verified: Boolean(row.profiles?.is_verified),
    department: (row.categories?.department || "homme") as DepartmentSlug,
    category_slug: row.categories?.slug || "",
    category_name: row.categories?.name || "",
    subcategory_slug: row.categories?.slug || "",
    subcategory_name: row.categories?.name || "",
    brand_slug: row.brands?.slug || "autre",
    brand_name: row.brands?.name || "Marque",
    primary_material_slug: row.primary_material?.slug || "",
    primary_material_name: row.primary_material?.name || "",
    secondary_material_slug: row.secondary_material?.slug || null,
    secondary_material_name: row.secondary_material?.name || null,
    composition_percentage: row.composition_percentage ?? null,
    composition_details: details,
    is_noble_material: Boolean(row.primary_material?.is_noble),
    title: row.title,
    description: row.description,
    condition: row.condition,
    size_label: row.size_label,
    measurements: row.measurements || "",
    color: row.color || "",
    price_mad: Number(row.price_mad) || 0,
    city: row.city,
    photo_front_url: row.photo_front_url,
    photo_brand_tag_url: row.photo_brand_tag_url,
    photo_composition_tag_url: row.photo_composition_tag_url,
    status: row.status,
    moderation_reason: row.moderation_reason ?? null,
    moderation_note: row.moderation_note ?? null,
    reviewed_at: row.reviewed_at ?? null,
    created_at: row.created_at,
    is_demo: false,
  };
}

const SELECT_BASE = `
  id, seller_id, title, description, condition, size_label, measurements, color,
  composition_percentage, price_mad, city,
  photo_front_url, photo_brand_tag_url, photo_composition_tag_url,
  status, created_at,
  profiles:seller_id (username, full_name, age, city, phone_number, transaction_mode, is_verified),
  categories:category_id (slug, name, department),
  brands:brand_id (slug, name),
  primary_material:primary_material_id (slug, name, is_noble),
  secondary_material:secondary_material_id (slug, name)
`;

const SELECT_WITH_DETAILS = `
  id, seller_id, title, description, condition, size_label, measurements, color,
  composition_percentage, composition_details, price_mad, city,
  photo_front_url, photo_brand_tag_url, photo_composition_tag_url,
  status, moderation_reason, moderation_note, reviewed_at, created_at,
  profiles:seller_id (username, full_name, age, city, phone_number, transaction_mode, is_verified),
  categories:category_id (slug, name, department),
  brands:brand_id (slug, name),
  primary_material:primary_material_id (slug, name, is_noble),
  secondary_material:secondary_material_id (slug, name)
`;

/**
 * Récupère UNIQUEMENT les annonces marketplace des vendeurs au Maroc (`public.listings`).
 * Le stock personnel Sourcing vit dans une table séparée (`public.sourcing_inventory`)
 * et ne remonte jamais dans le catalogue.
 */
export async function fetchPublicMarketplaceListings(): Promise<ListingRecord[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const withDetails = await supabase
    .from("listings")
    .select(SELECT_WITH_DETAILS)
    .in("status", ["active", "reserved"])
    .order("created_at", { ascending: false });

  if (!withDetails.error && withDetails.data) {
    return (withDetails.data as unknown as RawSupabaseListing[]).map(mapRow);
  }

  // Rétrocompatibilité tant que la migration `composition_details` n'est pas jouée
  const base = await supabase
    .from("listings")
    .select(SELECT_BASE)
    .in("status", ["active", "reserved"])
    .order("created_at", { ascending: false });

  if (base.error || !base.data) return [];
  return (base.data as unknown as RawSupabaseListing[]).map(mapRow);
}

export async function fetchMyListings(sellerId: string): Promise<ListingRecord[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const withDetails = await supabase
    .from("listings")
    .select(SELECT_WITH_DETAILS)
    .eq("seller_id", sellerId)
    .order("created_at", { ascending: false });

  if (!withDetails.error && withDetails.data) {
    return (withDetails.data as unknown as RawSupabaseListing[]).map(mapRow);
  }

  const base = await supabase
    .from("listings")
    .select(SELECT_BASE)
    .eq("seller_id", sellerId)
    .order("created_at", { ascending: false });

  if (base.error || !base.data) return [];
  return (base.data as unknown as RawSupabaseListing[]).map(mapRow);
}

export async function updateMyListing(
  id: string,
  patch: {
    title?: string;
    description?: string;
    price_mad?: number;
    size_label?: string;
    condition?: ConditionCode;
    city?: string;
    status?: ListingStatus;
    photo_front_url?: string;
    photo_brand_tag_url?: string;
    photo_composition_tag_url?: string;
  }
) {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase non configuré");
  const { error } = await supabase.from("listings").update(patch).eq("id", id);
  if (error) throw error;
}

export async function deleteMyListing(id: string) {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase non configuré");
  const { error } = await supabase.from("listings").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchListingsByIds(ids: string[]): Promise<ListingRecord[]> {
  if (ids.length === 0) return [];
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const withDetails = await supabase
    .from("listings")
    .select(SELECT_WITH_DETAILS)
    .in("id", ids);

  if (!withDetails.error && withDetails.data) {
    return (withDetails.data as unknown as RawSupabaseListing[]).map(mapRow);
  }

  const base = await supabase.from("listings").select(SELECT_BASE).in("id", ids);

  if (base.error || !base.data) return [];
  return (base.data as unknown as RawSupabaseListing[]).map(mapRow);
}

/**
 * Récupère une annonce uniquement si elle est publiée (`active` ou `reserved`),
 * afin qu'une pièce en vérification, en brouillon, vendue ou archivée ne s'affiche
 * jamais sur la fiche publique `/annonce?id=...`.
 */
export async function fetchPublicListingById(
  id: string
): Promise<ListingRecord | null> {
  if (!id) return null;
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const withDetails = await supabase
    .from("listings")
    .select(SELECT_WITH_DETAILS)
    .eq("id", id)
    .in("status", ["active", "reserved"])
    .maybeSingle();

  if (!withDetails.error) {
    return withDetails.data
      ? mapRow(withDetails.data as unknown as RawSupabaseListing)
      : null;
  }

  const base = await supabase
    .from("listings")
    .select(SELECT_BASE)
    .eq("id", id)
    .in("status", ["active", "reserved"])
    .maybeSingle();

  if (base.error || !base.data) return null;
  return mapRow(base.data as unknown as RawSupabaseListing);
}
