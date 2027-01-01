"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import {
  ALL_CITIES_MOROCCO,
  COLORS,
  CONDITIONS,
  DEPARTMENTS,
  OPEN_CITIES,
  SIZE_FORMATS,
  isCityOpen,
} from "@/lib/taxonomy";
import { useCatalogRefs } from "@/lib/catalog-refs";
import { useAuth } from "@/lib/use-auth";
import {
  fetchRecentUserEvents,
  rankListingsForUser,
  trackUserEvent,
  type UserEventRow,
} from "@/lib/personalization";
import { DEMO_LISTINGS } from "@/data/demo-listings";
import { fetchPublicMarketplaceListings } from "@/lib/listings-service";
import type { ListingRecord } from "@/lib/types";
import { ListingCard } from "@/components/ListingCard";
import { CityWaitlistCard } from "@/components/CityWaitlistCard";
import { SearchableSelect } from "@/components/SearchableSelect";
import { EDITORIAL_EASE } from "@/components/MotionPrimitives";

type SortMode = "recommended" | "newest" | "price_asc" | "price_desc";

export function CatalogBrowser() {
  const searchParams = useSearchParams();
  const initialDept = searchParams.get("department") || "";
  const initialMat = searchParams.get("material") || "";
  const initialBrand = searchParams.get("brand") || "";
  const initialCity = searchParams.get("city") || "";
  const initialQ = searchParams.get("q") || "";

  const { user, profile } = useAuth();
  const { brands, materials } = useCatalogRefs();
  const appliedUserDefaultRef = useRef(false);
  const [userEvents, setUserEvents] = useState<UserEventRow[]>([]);
  const [liveListings, setLiveListings] = useState<ListingRecord[]>([]);
  const [query, setQuery] = useState(initialQ);
  const [department, setDepartment] = useState(initialDept);
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState(initialBrand);
  const [material, setMaterial] = useState(initialMat);
  const [color, setColor] = useState("");
  const [condition, setCondition] = useState("");
  const [size, setSize] = useState("");
  const [city, setCity] = useState(initialCity);
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState<SortMode>("newest");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Applique le rayon et le tri "Pour vous" une seule fois pour un utilisateur connecté
  useEffect(() => {
    if (!user || !profile || appliedUserDefaultRef.current) return;
    appliedUserDefaultRef.current = true;
    if (!initialDept && !initialBrand && !initialMat && !initialQ && profile.gender_preference) {
      setDepartment(profile.gender_preference);
    }
    setSort("recommended");
  }, [user, profile, initialDept, initialBrand, initialMat, initialQ]);

  useEffect(() => {
    if (!user) {
      appliedUserDefaultRef.current = false;
      setUserEvents((prev) => (prev.length === 0 ? prev : []));
      return;
    }
    let mounted = true;
    fetchRecentUserEvents(user.id).then((rows) => {
      if (mounted) setUserEvents(rows);
    });
    return () => {
      mounted = false;
    };
  }, [user]);

  const brandOptions = useMemo(
    () => brands.map((b) => ({ value: b.slug, label: b.name })),
    [brands]
  );

  const materialOptions = useMemo(
    () => materials.map((m) => ({ value: m.slug, label: m.name, group: m.group })),
    [materials]
  );

  const cityOptions = useMemo(
    () => [
      ...OPEN_CITIES.map((c) => ({ value: c, label: c, group: "Disponibles" })),
      ...ALL_CITIES_MOROCCO.filter((c) => !isCityOpen(c)).map((c) => ({
        value: c,
        label: `${c} (bientôt)`,
        group: "Bientôt",
      })),
    ],
    []
  );

  // Le catalogue affiche uniquement les annonces vendeurs Maroc (`public.listings`).
  // Les pièces personnelles Sourcing vivent séparément dans `public.sourcing_inventory`.
  // Pour masquer les démos au lancement officiel, retourner `liveListings` directement.
  useEffect(() => {
    let mounted = true;
    fetchPublicMarketplaceListings().then((rows) => {
      if (mounted && rows.length > 0) setLiveListings(rows);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const catalogSource = useMemo(
    () => (liveListings.length > 0 ? liveListings : DEMO_LISTINGS),
    [liveListings]
  );

  const availableCategories = useMemo(() => {
    const depts = department
      ? DEPARTMENTS.filter((d) => d.slug === department)
      : DEPARTMENTS;
    return depts.flatMap((d) =>
      d.categories.map((c) => ({
        ...c,
        label: department ? c.name : `${d.name} · ${c.name}`,
      }))
    );
  }, [department]);

  const sizeGroups = useMemo(() => {
    const selectedCat = availableCategories.find((c) => c.slug === category);
    if (selectedCat && SIZE_FORMATS[selectedCat.size_format]) {
      return [
        {
          label: SIZE_FORMATS[selectedCat.size_format].label,
          values: SIZE_FORMATS[selectedCat.size_format].values,
        },
      ];
    }

    if (department === "femme") {
      return [
        { label: "Vêtements (Hauts, robes, manteaux)", values: SIZE_FORMATS.women_apparel.values },
        { label: "Pantalons & jeans", values: SIZE_FORMATS.women_bottoms.values },
        { label: "Chaussures (EU)", values: SIZE_FORMATS.women_shoes_eu.values },
        { label: "Ceintures (cm)", values: SIZE_FORMATS.belts_cm.values },
      ];
    }

    if (department === "homme") {
      return [
        { label: "Vêtements (Lettres)", values: SIZE_FORMATS.men_apparel.values },
        { label: "Costumes & blazers (FR-EU)", values: SIZE_FORMATS.men_tailoring_eu.values },
        { label: "Pantalons & jeans", values: SIZE_FORMATS.men_bottoms.values },
        { label: "Chaussures (EU)", values: SIZE_FORMATS.men_shoes_eu.values },
        { label: "Ceintures (cm)", values: SIZE_FORMATS.belts_cm.values },
      ];
    }

    if (department === "enfants") {
      return [
        { label: "Vêtements Enfant (âge / cm)", values: SIZE_FORMATS.kids_age.values },
        { label: "Chaussures Enfant (EU)", values: SIZE_FORMATS.kids_shoes_eu.values },
      ];
    }

    return [
      { label: "Vêtements Homme (Lettres)", values: SIZE_FORMATS.men_apparel.values },
      { label: "Costumes & blazers (FR-EU)", values: SIZE_FORMATS.men_tailoring_eu.values },
      { label: "Vêtements Femme (Lettre / FR)", values: SIZE_FORMATS.women_apparel.values },
      { label: "Pantalons & jeans Homme", values: SIZE_FORMATS.men_bottoms.values },
      { label: "Pantalons & jeans Femme", values: SIZE_FORMATS.women_bottoms.values },
      { label: "Chaussures Femme (EU)", values: SIZE_FORMATS.women_shoes_eu.values },
      { label: "Chaussures Homme (EU)", values: SIZE_FORMATS.men_shoes_eu.values },
      { label: "Enfants (âge / cm)", values: SIZE_FORMATS.kids_age.values },
      { label: "Chaussures Enfant (EU)", values: SIZE_FORMATS.kids_shoes_eu.values },
      { label: "Ceintures (cm)", values: SIZE_FORMATS.belts_cm.values },
    ];
  }, [availableCategories, category, department]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = catalogSource.filter((item) => {
      if (q) {
        const extraMats = (item.composition_details ?? []).map((m) => m.name).join(" ");
        const hay = `${item.brand_name} ${item.title} ${item.primary_material_name} ${item.secondary_material_name ?? ""} ${extraMats} ${item.city} ${item.color}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (department && item.department !== department) return false;
      if (category && item.category_slug !== category) return false;
      if (brand && item.brand_slug !== brand) return false;
      if (material) {
        const matchesPrimary = item.primary_material_slug === material;
        const matchesSecondary = item.secondary_material_slug === material;
        const matchesBlend = Boolean(
          item.composition_details?.some((entry) => entry.slug === material)
        );
        if (!matchesPrimary && !matchesSecondary && !matchesBlend) return false;
      }
      if (color) {
        const target = color.toLowerCase();
        const itemColor = (item.color || "").toLowerCase();
        const tokens = target.split("/").map((t) => t.trim());
        if (!tokens.some((t) => itemColor.includes(t))) return false;
      }
      if (condition && item.condition !== condition) return false;
      if (size && item.size_label !== size) return false;
      if (city && isCityOpen(city) && item.city !== city) return false;
      if (maxPrice && item.price_mad > Number(maxPrice)) return false;
      return true;
    });

    if (sort === "recommended") {
      return rankListingsForUser(list, profile, userEvents);
    }
    if (sort === "price_asc") {
      return [...list].sort((a, b) => a.price_mad - b.price_mad);
    }
    if (sort === "price_desc") {
      return [...list].sort((a, b) => b.price_mad - a.price_mad);
    }
    return [...list].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [catalogSource, query, department, category, brand, material, color, condition, size, city, maxPrice, sort, profile, userEvents]);

  const activeFilterCount = [
    category,
    brand,
    material,
    color,
    condition,
    size,
    city,
    maxPrice,
  ].filter(Boolean).length;

  const showWaitlist = Boolean(city && !isCityOpen(city));

  function resetFilters() {
    setQuery("");
    setDepartment("");
    setCategory("");
    setBrand("");
    setMaterial("");
    setColor("");
    setCondition("");
    setSize("");
    setCity("");
    setMaxPrice("");
    setSort("newest");
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-12">
      {/* En-tête */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="break-words font-serif text-[clamp(2rem,8vw,3rem)] leading-[1.08] text-[#111110]">
            Catalogue
          </h1>
          <p className="mt-1 text-sm text-[#66635E]">
            {showWaitlist
              ? `Ouverture prochaine à ${city}`
              : `${filtered.length} pièce${filtered.length > 1 ? "s" : ""} disponible${filtered.length > 1 ? "s" : ""}`}
          </p>
        </div>
        {(query || department || activeFilterCount > 0) && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 self-start text-xs text-[#66635E] hover:text-[#111110] sm:self-auto"
          >
            <RotateCcw className="h-3 w-3" />
            Tout effacer
          </button>
        )}
      </div>

      {/* Ligne unique alignée : Catégories + Recherche + Tri + Filtres */}
      <div className="mt-6 flex flex-col gap-3 border-y border-[#E5E2DC] py-3.5 lg:flex-row lg:items-center lg:justify-between">
        {/* Rayons alignés (retour à la ligne propre sur très petits écrans) */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { value: "", label: "Tout" },
            { value: "femme", label: "Femme" },
            { value: "homme", label: "Homme" },
            { value: "enfants", label: "Enfants" },
          ].map((d) => (
            <button
              key={d.label}
              type="button"
              onClick={() => {
                setDepartment(d.value);
                setCategory("");
              }}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                department === d.value
                  ? "bg-[#111110] text-[#FAF9F6]"
                  : "border border-[#E5E2DC] bg-white text-[#66635E] hover:border-[#111110] hover:text-[#111110]"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>

        {/* Recherche + Tri + Filtres */}
        <div className="flex flex-wrap items-center gap-2.5 lg:flex-nowrap">
          <div className="flex min-h-[42px] w-full items-center gap-2 rounded-full border border-[#E5E2DC] bg-white px-3.5 focus-within:border-[#111110] sm:w-auto sm:flex-1 lg:w-60 lg:flex-none">
            <Search className="h-3.5 w-3.5 shrink-0 text-[#66635E]" />
            <input
              type="search"
              aria-label="Rechercher une marque ou un modèle"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Marque, modèle…"
              className="min-h-[40px] w-full bg-transparent py-2 text-xs text-[#111110] placeholder:text-[#66635E] focus:outline-none"
            />
          </div>

          <select
            aria-label="Trier les résultats"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortMode)}
            className="rounded-full border border-[#E5E2DC] bg-white px-3.5 py-2 text-xs text-[#111110] focus:border-[#111110] focus:outline-none"
          >
            {user && <option value="recommended">Pour vous</option>}
            <option value="newest">Plus récents</option>
            <option value="price_asc">Prix croissant</option>
            <option value="price_desc">Prix décroissant</option>
          </select>

          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
              filtersOpen || activeFilterCount > 0
                ? "border-[#111110] bg-[#111110] text-[#FAF9F6]"
                : "border-[#E5E2DC] bg-white text-[#111110] hover:border-[#111110]"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filtres{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
          </button>
        </div>
      </div>

      {/* Panneau de filtres avancés (incluant Couleur) */}
      <AnimatePresence>
        {filtersOpen && (
          <motion.section
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            className="relative z-20"
          >
            <div className="mt-4 rounded-2xl border border-[#E5E2DC] bg-white p-5">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-xs font-medium text-[#111110]">
                  Tous les filtres
                </p>
                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  className="text-[#66635E] hover:text-[#111110]"
                  aria-label="Fermer les filtres"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label htmlFor="filter-category" className="field-label">
                    Catégorie
                  </label>
                  <select
                    id="filter-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="field-input"
                  >
                    <option value="">Toutes les catégories</option>
                    {availableCategories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="filter-brand" className="field-label">
                    Marque
                  </label>
                  <SearchableSelect
                    id="filter-brand"
                    value={brand}
                    onChange={(nextBrand) => {
                      setBrand(nextBrand);
                      if (nextBrand) {
                        trackUserEvent(user?.id, {
                          event_type: "filter_brand",
                          brand_slug: nextBrand,
                          department: department || null,
                        });
                      }
                    }}
                    options={brandOptions}
                    allLabel="Toutes les marques"
                    searchPlaceholder="Rechercher une marque…"
                    emptyLabel="Aucun résultat"
                  />
                </div>

                <div>
                  <label htmlFor="filter-material" className="field-label">
                    Matière
                  </label>
                  <SearchableSelect
                    id="filter-material"
                    value={material}
                    onChange={(nextMat) => {
                      setMaterial(nextMat);
                      if (nextMat) {
                        trackUserEvent(user?.id, {
                          event_type: "filter_material",
                          material_slug: nextMat,
                          department: department || null,
                        });
                      }
                    }}
                    options={materialOptions}
                    allLabel="Toutes les matières"
                    searchPlaceholder="Rechercher une matière…"
                    emptyLabel="Aucun résultat"
                  />
                </div>

                <div>
                  <label htmlFor="filter-color" className="field-label">
                    Couleur
                  </label>
                  <select
                    id="filter-color"
                    value={color}
                    onChange={(e) => {
                      const nextColor = e.target.value;
                      setColor(nextColor);
                      if (nextColor) {
                        trackUserEvent(user?.id, {
                          event_type: "filter_color",
                          color: nextColor,
                          department: department || null,
                        });
                      }
                    }}
                    className="field-input"
                  >
                    <option value="">Toutes les couleurs</option>
                    {COLORS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="filter-size" className="field-label">
                    Taille
                  </label>
                  <select
                    id="filter-size"
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    className="field-input"
                  >
                    <option value="">Toutes les tailles</option>
                    {sizeGroups.map((group) => (
                      <optgroup key={group.label} label={group.label}>
                        {group.values.map((s) => (
                          <option key={`${group.label}-${s}`} value={s}>
                            {s}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="filter-condition" className="field-label">
                    État
                  </label>
                  <select
                    id="filter-condition"
                    value={condition}
                    onChange={(e) => setCondition(e.target.value)}
                    className="field-input"
                  >
                    <option value="">Tous les états</option>
                    {CONDITIONS.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="filter-city" className="field-label">
                    Ville
                  </label>
                  <SearchableSelect
                    id="filter-city"
                    value={city}
                    onChange={setCity}
                    options={cityOptions}
                    allLabel="Toutes les villes"
                    searchPlaceholder="Rechercher une ville…"
                    emptyLabel="Aucun résultat"
                  />
                </div>

                <div>
                  <label htmlFor="filter-price" className="field-label">
                    Prix max (MAD)
                  </label>
                  <input
                    id="filter-price"
                    type="number"
                    min={100}
                    step={100}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="Ex. 2000"
                    className="field-input"
                  />
                </div>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Résultats ou Waitlist */}
      {showWaitlist ? (
        <div className="mt-8">
          <CityWaitlistCard city={city} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#E5E2DC] bg-white p-12 text-center">
          <p className="font-serif text-2xl text-[#111110]">
            Aucune pièce trouvée.
          </p>
          <p className="mt-1 text-sm text-[#66635E]">
            Essayez d’enlever un filtre ou de chercher un autre mot-clé.
          </p>
          <button type="button" onClick={resetFilters} className="btn-secondary mt-6">
            Tout réinitialiser
          </button>
        </div>
      ) : (
        <motion.div
          layout
          className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
