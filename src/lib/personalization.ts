"use client";

import { getSupabaseClient } from "@/lib/supabase/client";
import type { UserProfile } from "@/components/AuthProvider";
import type { ListingRecord } from "@/lib/types";

export type UserEventType =
  | "view_listing"
  | "favorite_add"
  | "filter_brand"
  | "filter_material"
  | "filter_color"
  | "whatsapp_click";

export interface UserEventRow {
  event_type: UserEventType;
  department: string | null;
  brand_slug: string | null;
  material_slug: string | null;
  color: string | null;
  listing_ref: string | null;
  created_at: string;
}

const EVENT_WEIGHTS: Record<UserEventType, number> = {
  whatsapp_click: 6,
  favorite_add: 5,
  view_listing: 2,
  filter_brand: 2,
  filter_material: 1.5,
  filter_color: 1,
};

/**
 * Enregistre un signal léger (privé par utilisateur, RLS) pour personnaliser
 * progressivement le flux façon Vinted. N'interrompt jamais l'expérience utilisateur.
 */
export function trackUserEvent(
  userId: string | null | undefined,
  event: {
    event_type: UserEventType;
    department?: string | null;
    brand_slug?: string | null;
    material_slug?: string | null;
    color?: string | null;
    listing_ref?: string | null;
  }
) {
  if (!userId) return;
  const supabase = getSupabaseClient();
  if (!supabase) return;

  void supabase
    .from("user_events")
    .insert({
      user_id: userId,
      event_type: event.event_type,
      department: event.department ?? null,
      brand_slug: event.brand_slug ?? null,
      material_slug: event.material_slug ?? null,
      color: event.color ?? null,
      listing_ref: event.listing_ref ?? null,
    })
    .then(() => {});
}

export async function fetchRecentUserEvents(userId: string): Promise<UserEventRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("user_events")
    .select("event_type, department, brand_slug, material_slug, color, listing_ref, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(120);

  if (error || !data) return [];
  return data as UserEventRow[];
}

function recencyFactor(iso: string): number {
  const ageDays = Math.max(0, (Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (ageDays <= 3) return 1.0;
  if (ageDays <= 14) return 0.7;
  if (ageDays <= 30) return 0.45;
  return 0.25;
}

/**
 * Classe les annonces selon :
 * 1) Préférence explicite de rayon (Femme / Homme)
 * 2) Marques, matières et couleurs déclarées dans le profil
 * 3) Signaux récents (vues, favoris, filtres, clics WhatsApp)
 * 4) Fraîcheur de l'annonce
 */
export function rankListingsForUser(
  listings: ListingRecord[],
  profile: UserProfile | null,
  events: UserEventRow[]
): ListingRecord[] {
  if (!profile && events.length === 0) return listings;

  const brandScore = new Map<string, number>();
  const matScore = new Map<string, number>();
  const colorScore = new Map<string, number>();
  const deptScore = new Map<string, number>();

  for (const b of profile?.preferred_brands ?? []) {
    brandScore.set(b, (brandScore.get(b) ?? 0) + 12);
  }
  for (const m of profile?.preferred_materials ?? []) {
    matScore.set(m, (matScore.get(m) ?? 0) + 10);
  }
  for (const c of profile?.preferred_colors ?? []) {
    colorScore.set(c.toLowerCase(), (colorScore.get(c.toLowerCase()) ?? 0) + 6);
  }

  for (const ev of events) {
    const w = (EVENT_WEIGHTS[ev.event_type] ?? 1) * recencyFactor(ev.created_at);
    if (ev.brand_slug) {
      brandScore.set(ev.brand_slug, (brandScore.get(ev.brand_slug) ?? 0) + w);
    }
    if (ev.material_slug) {
      matScore.set(ev.material_slug, (matScore.get(ev.material_slug) ?? 0) + w);
    }
    if (ev.color) {
      const ck = ev.color.toLowerCase();
      colorScore.set(ck, (colorScore.get(ck) ?? 0) + w);
    }
    if (ev.department) {
      deptScore.set(ev.department, (deptScore.get(ev.department) ?? 0) + w * 0.5);
    }
  }

  return [...listings].sort((a, b) => {
    const score = (item: ListingRecord) => {
      let s = 0;

      // 1. Genre déclaré (priorité forte pour un flux proche de Vinted)
      if (profile?.gender_preference) {
        if (item.department === profile.gender_preference) s += 40;
        else if (item.department === "enfants") s -= 5;
        else s -= 20;
      }

      // 2. Affinité implicite rayon
      s += deptScore.get(item.department) ?? 0;

      // 3. Marque
      s += brandScore.get(item.brand_slug) ?? 0;

      // 4. Matières (inclut mélanges multi-matières)
      s += matScore.get(item.primary_material_slug) ?? 0;
      if (item.secondary_material_slug) {
        s += (matScore.get(item.secondary_material_slug) ?? 0) * 0.7;
      }
      if (item.composition_details) {
        for (const entry of item.composition_details) {
          if (entry.slug !== item.primary_material_slug) {
            s += (matScore.get(entry.slug) ?? 0) * 0.5;
          }
        }
      }

      // 5. Couleur
      const itemColor = (item.color || "").toLowerCase();
      for (const [ck, w] of colorScore.entries()) {
        if (itemColor && (itemColor.includes(ck) || ck.includes(itemColor))) {
          s += w;
        }
      }

      // 6. Fraîcheur (bonus doux jusqu'à +8 pts)
      const ageDays = Math.max(0, (Date.now() - new Date(item.created_at).getTime()) / 86_400_000);
      s += Math.max(0, 8 - ageDays * 0.5);

      return s;
    };

    return score(b) - score(a);
  });
}
