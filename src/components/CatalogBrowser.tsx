"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, RotateCcw } from "lucide-react";
import {
  ALL_CITIES_MOROCCO,
  CONDITIONS,
  DEPARTMENTS,
  FEATURED_BRANDS,
  NOBLE_MATERIALS,
  OPEN_CITIES,
  OTHER_MATERIALS,
  SIZE_FORMATS,
  SYNTHETIC_MATERIALS,
  isCityOpen,
} from "@/lib/taxonomy";
import { DEMO_LISTINGS } from "@/data/demo-listings";
import { ListingCard } from "@/components/ListingCard";
import { CityWaitlistCard } from "@/components/CityWaitlistCard";

export function CatalogBrowser() {
  const searchParams = useSearchParams();
  const initialDept = searchParams.get("department") || "";
  const initialMat = searchParams.get("material") || "";

  const [department, setDepartment] = useState(initialDept);
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [material, setMaterial] = useState(initialMat);
  const [condition, setCondition] = useState("");
  const [size, setSize] = useState("");
  const [city, setCity] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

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

  const availableSizes = useMemo(() => {
    const selectedCat = availableCategories.find((c) => c.slug === category);
    if (selectedCat && SIZE_FORMATS[selectedCat.size_format]) {
      return SIZE_FORMATS[selectedCat.size_format].values;
    }
    return Array.from(
      new Set([
        ...SIZE_FORMATS.men_apparel.values,
        ...SIZE_FORMATS.women_apparel.values,
        ...SIZE_FORMATS.men_tailoring_eu.values,
        ...SIZE_FORMATS.men_shoes_eu.values.slice(0, 8),
      ])
    );
  }, [availableCategories, category]);

  const filtered = useMemo(() => {
    return DEMO_LISTINGS.filter((item) => {
      if (department && item.department !== department) return false;
      if (category && item.category_slug !== category) return false;
      if (brand && item.brand_slug !== brand) return false;
      if (material && item.primary_material_slug !== material) return false;
      if (condition && item.condition !== condition) return false;
      if (size && item.size_label !== size) return false;
      if (city && isCityOpen(city) && item.city !== city) return false;
      if (maxPrice && item.price_mad > Number(maxPrice)) return false;
      return true;
    });
  }, [department, category, brand, material, condition, size, city, maxPrice]);

  const showWaitlist = Boolean(city && !isCityOpen(city));

  function resetFilters() {
    setDepartment("");
    setCategory("");
    setBrand("");
    setMaterial("");
    setCondition("");
    setSize("");
    setCity("");
    setMaxPrice("");
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-14">
      <div className="flex flex-col justify-between gap-4 border-b border-[#DFD8CB] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#8C6D46]">
            Vestiaire vérifié · Casablanca &amp; Rabat
          </p>
          <h1 className="mt-2 font-serif text-4xl text-[#1C1917] md:text-5xl">
            Catalogue
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <p className="text-xs uppercase tracking-[0.14em] text-[#655D54]">
            {showWaitlist ? "Ouverture prochaine" : `${filtered.length} pièce${filtered.length > 1 ? "s" : ""}`}
          </p>
          <button
            type="button"
            onClick={() => setShowFiltersMobile((v) => !v)}
            className="inline-flex items-center gap-2 border border-[#1C1917] px-4 py-2 text-[11px] uppercase tracking-[0.15em] md:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filtres
          </button>
        </div>
      </div>

      {/* Barre de filtres */}
      <section
        className={`mt-6 border border-[#DFD8CB] bg-[#FCFAF6] p-5 md:block ${
          showFiltersMobile ? "block" : "hidden"
        }`}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="filter-department" className="field-label">
              Rayon
            </label>
            <select
              id="filter-department"
              value={department}
              onChange={(e) => {
                setDepartment(e.target.value);
                setCategory("");
              }}
              className="field-input"
            >
              <option value="">Tous les rayons</option>
              {DEPARTMENTS.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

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
            <label htmlFor="filter-material" className="field-label">
              Matière (nobles en priorité)
            </label>
            <select
              id="filter-material"
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              className="field-input"
            >
              <option value="">Toutes les matières</option>
              <optgroup label="Matières nobles">
                {NOBLE_MATERIALS.map((m) => (
                  <option key={m.slug} value={m.slug}>
                    {m.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Autres fibres naturelles / artificielles">
                {OTHER_MATERIALS.map((m) => (
                  <option key={m.slug} value={m.slug}>
                    {m.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Synthétiques">
                {SYNTHETIC_MATERIALS.map((m) => (
                  <option key={m.slug} value={m.slug}>
                    {m.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <div>
            <label htmlFor="filter-brand" className="field-label">
              Marque
            </label>
            <select
              id="filter-brand"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="field-input"
            >
              <option value="">Toutes les marques</option>
              {FEATURED_BRANDS.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name}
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
              {availableSizes.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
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
            <select
              id="filter-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="field-input"
            >
              <option value="">Casablanca &amp; Rabat (ouvertes)</option>
              <optgroup label="Villes ouvertes">
                {OPEN_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Ouverture prochaine">
                {ALL_CITIES_MOROCCO.filter((c) => !isCityOpen(c)).map((c) => (
                  <option key={c} value={c}>
                    {c} (bientôt)
                  </option>
                ))}
              </optgroup>
            </select>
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

        <div className="mt-4 flex justify-end border-t border-[#DFD8CB] pt-4">
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.15em] text-[#655D54] hover:text-[#1C1917]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Réinitialiser
          </button>
        </div>
      </section>

      {/* Encart liste d'attente si ville hors Casablanca / Rabat */}
      {showWaitlist ? (
        <div className="mt-10">
          <CityWaitlistCard city={city} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 border border-[#DFD8CB] bg-[#FCFAF6] p-12 text-center">
          <p className="font-serif text-2xl text-[#1C1917]">
            Aucune pièce ne correspond à ces critères.
          </p>
          <p className="mt-2 text-sm text-[#655D54]">
            Élargissez vos filtres ou confiez-nous une recherche sur mesure en
            Europe.
          </p>
          <button type="button" onClick={resetFilters} className="btn-secondary mt-6">
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((item) => (
            <ListingCard key={item.id} listing={item} />
          ))}
        </div>
      )}
    </div>
  );
}
