"use client";

import { useEffect, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import {
  FEATURED_BRANDS,
  NOBLE_MATERIALS,
  OTHER_MATERIALS,
  SYNTHETIC_MATERIALS,
} from "@/lib/taxonomy";

export interface RefOption {
  slug: string;
  name: string;
  group?: string;
}

let cachedBrands: RefOption[] | null = null;
let cachedMaterials: RefOption[] | null = null;

function staticBrands(): RefOption[] {
  return [...FEATURED_BRANDS]
    .sort((a, b) => a.name.localeCompare(b.name, "fr"))
    .map((b) => ({ slug: b.slug, name: b.name }));
}

function staticMaterials(): RefOption[] {
  return [
    ...NOBLE_MATERIALS.map((m) => ({
      slug: m.slug,
      name: m.name,
      group: "Matières naturelles",
    })),
    ...OTHER_MATERIALS.map((m) => ({
      slug: m.slug,
      name: m.name,
      group: "Autres fibres",
    })),
    ...SYNTHETIC_MATERIALS.map((m) => ({
      slug: m.slug,
      name: m.name,
      group: "Synthétiques",
    })),
  ];
}

export function useCatalogRefs() {
  const [brands, setBrands] = useState<RefOption[]>(() => cachedBrands ?? staticBrands());
  const [materials, setMaterials] = useState<RefOption[]>(
    () => cachedMaterials ?? staticMaterials()
  );

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    let active = true;

    if (!cachedBrands) {
      supabase
        .from("brands")
        .select("slug, name")
        .order("name", { ascending: true })
        .then(({ data, error }) => {
          if (!active || error || !data || data.length === 0) return;
          const mapped: RefOption[] = (data as Array<{ slug: string; name: string }>).map(
            (r) => ({ slug: r.slug, name: r.name })
          );
          mapped.sort((a, b) => a.name.localeCompare(b.name, "fr"));
          cachedBrands = mapped;
          setBrands(mapped);
        });
    }

    if (!cachedMaterials) {
      supabase
        .from("materials")
        .select("slug, name, origin, is_noble")
        .order("name", { ascending: true })
        .then(({ data, error }) => {
          if (!active || error || !data || data.length === 0) return;
          const rows = data as Array<{
            slug: string;
            name: string;
            origin: string;
            is_noble: boolean;
          }>;
          const mapped: RefOption[] = rows.map((r) => ({
            slug: r.slug,
            name: r.name,
            group: r.is_noble
              ? "Matières naturelles"
              : r.origin === "synthetic"
                ? "Synthétiques"
                : "Autres fibres",
          }));
          const groupOrder: Record<string, number> = {
            "Matières naturelles": 0,
            "Autres fibres": 1,
            Synthétiques: 2,
          };
          mapped.sort((a, b) => {
            const ga = groupOrder[a.group ?? ""] ?? 9;
            const gb = groupOrder[b.group ?? ""] ?? 9;
            if (ga !== gb) return ga - gb;
            return a.name.localeCompare(b.name, "fr");
          });
          cachedMaterials = mapped;
          setMaterials(mapped);
        });
    }

    return () => {
      active = false;
    };
  }, []);

  return { brands, materials };
}
