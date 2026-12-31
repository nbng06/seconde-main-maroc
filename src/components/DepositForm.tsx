"use client";

import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { Upload, CheckCircle2, AlertCircle, X, Lock, Plus } from "lucide-react";
import {
  ALL_MATERIALS,
  COLORS,
  CONDITIONS,
  DEPARTMENTS,
  FEATURED_BRANDS,
  NOBLE_MATERIALS,
  OPEN_CITIES,
  OTHER_MATERIALS,
  SIZE_FORMATS,
  SYNTHETIC_MATERIALS,
} from "@/lib/taxonomy";
import {
  compressListingPhotoToWebP,
  type CompressedPhotoResult,
} from "@/lib/image-compression";
import { STORAGE_BUCKET, getSupabaseClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/use-auth";
import type { CompositionEntry, DepartmentSlug } from "@/lib/types";

type PhotoSlotKey = "front" | "brand_tag" | "composition_tag";

const PHOTO_SLOTS: Array<{
  key: PhotoSlotKey;
  label: string;
  helper: string;
}> = [
  {
    key: "front",
    label: "Article de face",
    helper: "Pièce entière à la lumière naturelle.",
  },
  {
    key: "brand_tag",
    label: "Étiquette de marque et taille",
    helper: "Griffe et taille nettement lisibles.",
  },
  {
    key: "composition_tag",
    label: "Étiquette de composition",
    helper: "Matières et pourcentages lisibles.",
  },
];

interface SelectedMaterial {
  slug: string;
  name: string;
  pct: string;
}

export function DepositForm() {
  const { user } = useAuth();

  const [department, setDepartment] = useState<DepartmentSlug>("homme");
  const [categorySlug, setCategorySlug] = useState("homme-vetements");
  const [brandSlug, setBrandSlug] = useState("ralph-lauren");
  const [color, setColor] = useState("Bleu marine");
  const [selectedMaterials, setSelectedMaterials] = useState<SelectedMaterial[]>([
    { slug: "laine", name: "Laine", pct: "100" },
  ]);
  const [materialToAdd, setMaterialToAdd] = useState("");
  const [condition, setCondition] = useState("very_good");
  const [sizeLabel, setSizeLabel] = useState("M");
  const [city, setCity] = useState<string>(OPEN_CITIES[0]);
  const [priceMad, setPriceMad] = useState("");
  const [title, setTitle] = useState("");
  const [measurements, setMeasurements] = useState("");
  const [description, setDescription] = useState("");

  const [photos, setPhotos] = useState<Record<PhotoSlotKey, CompressedPhotoResult | null>>({
    front: null,
    brand_tag: null,
    composition_tag: null,
  });
  const [compressing, setCompressing] = useState<Record<PhotoSlotKey, boolean>>({
    front: false,
    brand_tag: false,
    composition_tag: false,
  });
  const [slotError, setSlotError] = useState<string | null>(null);
  const [submitState, setSubmitState] = useState<
    "idle" | "submitting" | "done" | "auth_required" | "error"
  >("idle");
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);

  const categories = useMemo(() => {
    const dept = DEPARTMENTS.find((d) => d.slug === department);
    return dept?.categories ?? [];
  }, [department]);

  const sizeOptions = useMemo(() => {
    const selected = categories.find((c) => c.slug === categorySlug);
    const fmt = selected ? SIZE_FORMATS[selected.size_format] : SIZE_FORMATS.men_apparel;
    return fmt?.values ?? SIZE_FORMATS.men_apparel.values;
  }, [categories, categorySlug]);

  const totalPct = useMemo(() => {
    return selectedMaterials.reduce((sum, m) => {
      const n = Number(m.pct);
      return sum + (Number.isFinite(n) && n > 0 ? n : 0);
    }, 0);
  }, [selectedMaterials]);

  const hasPctValues = useMemo(
    () => selectedMaterials.some((m) => m.pct.trim() !== ""),
    [selectedMaterials]
  );

  const usedSlugs = useMemo(
    () => new Set(selectedMaterials.map((m) => m.slug)),
    [selectedMaterials]
  );

  const allThreeDistinctUploaded = useMemo(() => {
    const { front, brand_tag, composition_tag } = photos;
    if (!front || !brand_tag || !composition_tag) return false;
    const sigs = new Set([
      front.signature,
      brand_tag.signature,
      composition_tag.signature,
    ]);
    return sigs.size === 3;
  }, [photos]);

  function addMaterial(slug: string) {
    if (!slug || usedSlugs.has(slug)) return;
    const mat = ALL_MATERIALS.find((m) => m.slug === slug);
    if (!mat) return;
    setSelectedMaterials((prev) => [
      ...prev,
      { slug: mat.slug, name: mat.name, pct: "" },
    ]);
    setMaterialToAdd("");
  }

  function updateMaterialPct(slug: string, pct: string) {
    const sanitized = pct.replace(/[^0-9]/g, "");
    const capped =
      sanitized === "" ? "" : String(Math.min(100, Number(sanitized)));
    setSelectedMaterials((prev) =>
      prev.map((m) => (m.slug === slug ? { ...m, pct: capped } : m))
    );
  }

  function removeMaterial(slug: string) {
    setSelectedMaterials((prev) => prev.filter((m) => m.slug !== slug));
  }

  async function handleFileChange(slotKey: PhotoSlotKey, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setSlotError(null);
    setCompressing((prev) => ({ ...prev, [slotKey]: true }));

    try {
      const candidateSig = `${file.name}|${file.size}|${file.lastModified}`;
      const isDuplicate = (Object.keys(photos) as PhotoSlotKey[]).some(
        (k) => k !== slotKey && photos[k]?.signature === candidateSig
      );
      if (isDuplicate) {
        setSlotError("Chaque emplacement demande une photo différente.");
        return;
      }

      const compressed = await compressListingPhotoToWebP(file);
      setPhotos((prev) => {
        if (prev[slotKey]?.previewUrl) {
          URL.revokeObjectURL(prev[slotKey]!.previewUrl);
        }
        return { ...prev, [slotKey]: compressed };
      });
    } catch {
      setSlotError("Impossible de charger cette image. Essayez un fichier JPG, PNG ou WebP.");
    } finally {
      setCompressing((prev) => ({ ...prev, [slotKey]: false }));
      e.target.value = "";
    }
  }

  function removePhoto(slotKey: PhotoSlotKey) {
    setPhotos((prev) => {
      if (prev[slotKey]?.previewUrl) {
        URL.revokeObjectURL(prev[slotKey]!.previewUrl);
      }
      return { ...prev, [slotKey]: null };
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!allThreeDistinctUploaded) {
      setSubmitState("error");
      setSubmitMessage("Ajoutez les 3 photos avant de publier.");
      return;
    }

    if (selectedMaterials.length === 0) {
      setSubmitState("error");
      setSubmitMessage("Sélectionnez au moins une matière.");
      return;
    }

    if (hasPctValues && totalPct > 100) {
      setSubmitState("error");
      setSubmitMessage("Le total des pourcentages ne peut pas dépasser 100 %.");
      return;
    }

    setSubmitState("submitting");
    setSubmitMessage(null);

    try {
      const supabase = getSupabaseClient();
      if (!supabase) {
        setSubmitState("done");
        setSubmitMessage("Annonce prête à être publiée.");
        return;
      }

      const activeUser = user ?? (await supabase.auth.getUser()).data.user;
      if (!activeUser) {
        setSubmitState("auth_required");
        setSubmitMessage(
          "Connectez-vous ou créez un compte pour publier votre annonce."
        );
        return;
      }

      // 1. Upload des 3 photos (compressées silencieusement en WebP max 1200px)
      const stamp = Date.now();
      const uploadSlot = async (key: PhotoSlotKey) => {
        const item = photos[key]!;
        const path = `${activeUser.id}/${stamp}-${key}.webp`;
        const { error: uploadError } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(path, item.file, { contentType: "image/webp", upsert: false });
        if (uploadError) throw uploadError;
        return supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl;
      };

      const [frontUrl, brandTagUrl, compTagUrl] = await Promise.all([
        uploadSlot("front"),
        uploadSlot("brand_tag"),
        uploadSlot("composition_tag"),
      ]);

      // 2. Ordonner les fibres (pourcentage le plus élevé en premier)
      const orderedMaterials: CompositionEntry[] = [...selectedMaterials]
        .map((m) => ({
          slug: m.slug,
          name: m.name,
          pct: m.pct.trim() ? Number(m.pct) : null,
        }))
        .sort((a, b) => (b.pct ?? 0) - (a.pct ?? 0));

      const primaryMat = orderedMaterials[0];
      const secondaryMat = orderedMaterials[1] ?? null;

      // 3. Résoudre les IDs des tables de référence Supabase
      const [{ data: catRow }, { data: brandRow }, { data: matRows }] =
        await Promise.all([
          supabase
            .from("categories")
            .select("id")
            .eq("slug", categorySlug)
            .maybeSingle(),
          supabase
            .from("brands")
            .select("id")
            .eq("slug", brandSlug)
            .maybeSingle(),
          supabase
            .from("materials")
            .select("id, slug")
            .in(
              "slug",
              orderedMaterials.map((m) => m.slug)
            ),
        ]);

      const matIdMap = new Map(
        (matRows ?? []).map((r) => [r.slug as string, r.id as string])
      );
      const primaryMaterialId = matIdMap.get(primaryMat.slug);
      const secondaryMaterialId = secondaryMat
        ? (matIdMap.get(secondaryMat.slug) ?? null)
        : null;

      if (!catRow?.id || !primaryMaterialId) {
        throw new Error("Référentiel catégorie ou matière introuvable.");
      }

      const basePayload = {
        seller_id: activeUser.id,
        category_id: catRow.id,
        brand_id: brandRow?.id ?? null,
        primary_material_id: primaryMaterialId,
        secondary_material_id: secondaryMaterialId,
        title: title.trim(),
        description: description.trim(),
        condition,
        size_label: sizeLabel,
        measurements: measurements.trim() || null,
        color,
        composition_percentage: primaryMat.pct ?? null,
        price_mad: Number(priceMad),
        currency: "MAD",
        city,
        photo_front_url: frontUrl,
        photo_brand_tag_url: brandTagUrl,
        photo_composition_tag_url: compTagUrl,
        status: "pending_review",
      };

      let insertRes = await supabase
        .from("listings")
        .insert({ ...basePayload, composition_details: orderedMaterials });

      // Rétrocompatibilité si la colonne composition_details n'est pas encore créée
      if (
        insertRes.error &&
        insertRes.error.message.toLowerCase().includes("composition_details")
      ) {
        insertRes = await supabase.from("listings").insert(basePayload);
      }

      if (insertRes.error) throw insertRes.error;

      setSubmitState("done");
      setSubmitMessage(
        "Annonce enregistrée. Elle sera visible dans le catalogue après vérification."
      );
    } catch {
      setSubmitState("error");
      setSubmitMessage(
        "Une erreur est survenue lors de l’envoi de votre annonce."
      );
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Étape 1 : Les 3 photos */}
      <section className="rounded-2xl border border-[#E5E2DC] bg-white p-6 md:p-8">
        <div className="border-b border-[#E5E2DC] pb-4">
          <h2 className="font-serif text-3xl text-[#111110]">Photos</h2>
        </div>

        {slotError && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#8B2635]/30 bg-[#FDF3F4] px-4 py-3 text-sm text-[#8B2635]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{slotError}</span>
          </div>
        )}

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {PHOTO_SLOTS.map((slot) => {
            const photo = photos[slot.key];
            const isLoading = compressing[slot.key];
            return (
              <div
                key={slot.key}
                className="flex flex-col rounded-xl border border-[#E5E2DC] bg-[#FAF9F6] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-serif text-lg leading-snug text-[#111110]">
                    {slot.label}
                  </p>
                  {photo && (
                    <button
                      type="button"
                      onClick={() => removePhoto(slot.key)}
                      className="shrink-0 text-[#66635E] hover:text-[#111110]"
                      aria-label={`Supprimer ${slot.label}`}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-[#66635E]">{slot.helper}</p>

                {photo ? (
                  <div className="mt-4">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-lg border border-[#E5E2DC]">
                      <img
                        src={photo.previewUrl}
                        alt={slot.label}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#FAF9F6]/92 px-2.5 py-1 text-[11px] font-medium text-[#111110] backdrop-blur-sm">
                        <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.7} />
                        Ajoutée
                      </span>
                    </div>
                  </div>
                ) : (
                  <label className="mt-4 flex aspect-[4/5] cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#C9C4BA] bg-white px-4 text-center transition-colors hover:border-[#111110]">
                    <Upload className="h-5 w-5 text-[#66635E]" strokeWidth={1.5} />
                    <span className="mt-3 text-xs font-medium text-[#111110]">
                      {isLoading ? "Chargement…" : "Ajouter une photo"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      disabled={isLoading}
                      onChange={(e) => handleFileChange(slot.key, e)}
                    />
                  </label>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Étape 2 : Détails de la pièce */}
      <section className="rounded-2xl border border-[#E5E2DC] bg-white p-6 md:p-8">
        <div className="border-b border-[#E5E2DC] pb-4">
          <h2 className="font-serif text-3xl text-[#111110]">
            Détails de la pièce
          </h2>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2 lg:col-span-3">
            <label htmlFor="deposit-title" className="field-label">
              Titre
            </label>
            <input
              id="deposit-title"
              type="text"
              required
              minLength={5}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex. Blazer croisé flanelle gris anthracite"
              className="field-input"
            />
          </div>

          <div>
            <label htmlFor="deposit-department" className="field-label">
              Rayon
            </label>
            <select
              id="deposit-department"
              value={department}
              onChange={(e) => {
                const next = e.target.value as DepartmentSlug;
                setDepartment(next);
                const nextDept = DEPARTMENTS.find((d) => d.slug === next);
                const firstCat = nextDept?.categories[0];
                if (firstCat) {
                  setCategorySlug(firstCat.slug);
                  const fmt = SIZE_FORMATS[firstCat.size_format];
                  if (fmt?.values[0]) setSizeLabel(fmt.values[0]);
                }
              }}
              className="field-input"
            >
              <option value="femme">Femme</option>
              <option value="homme">Homme</option>
              <option value="enfants">Enfants</option>
            </select>
          </div>

          <div>
            <label htmlFor="deposit-category" className="field-label">
              Catégorie
            </label>
            <select
              id="deposit-category"
              value={categorySlug}
              onChange={(e) => {
                const nextCatSlug = e.target.value;
                setCategorySlug(nextCatSlug);
                const cat = categories.find((c) => c.slug === nextCatSlug);
                const fmt = cat ? SIZE_FORMATS[cat.size_format] : null;
                if (fmt?.values[0]) setSizeLabel(fmt.values[0]);
              }}
              className="field-input"
            >
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="deposit-brand" className="field-label">
              Marque
            </label>
            <select
              id="deposit-brand"
              value={brandSlug}
              onChange={(e) => setBrandSlug(e.target.value)}
              className="field-input"
            >
              {FEATURED_BRANDS.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="deposit-condition" className="field-label">
              État
            </label>
            <select
              id="deposit-condition"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className="field-input"
            >
              {CONDITIONS.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="deposit-size" className="field-label">
              Taille
            </label>
            <select
              id="deposit-size"
              value={sizeLabel}
              onChange={(e) => setSizeLabel(e.target.value)}
              className="field-input"
            >
              {sizeOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="deposit-color" className="field-label">
              Couleur
            </label>
            <select
              id="deposit-color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="field-input"
            >
              {COLORS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Composition multi-matières */}
          <div className="sm:col-span-2 lg:col-span-3">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="deposit-add-material" className="field-label mb-0">
                Composition (une ou plusieurs matières)
              </label>
              {hasPctValues && (
                <span
                  className={`text-xs tabular-nums ${
                    totalPct > 100
                      ? "font-medium text-[#8B2635]"
                      : totalPct === 100
                        ? "text-[#111110]"
                        : "text-[#66635E]"
                  }`}
                >
                  Total : {totalPct} %
                </span>
              )}
            </div>

            {selectedMaterials.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {selectedMaterials.map((mat) => (
                  <div
                    key={mat.slug}
                    className="inline-flex items-center gap-2 rounded-full border border-[#E5E2DC] bg-[#FAF9F6] py-1 pl-3.5 pr-1.5"
                  >
                    <span className="text-xs font-medium text-[#111110]">
                      {mat.name}
                    </span>
                    <div className="flex items-center gap-0.5 rounded-full border border-[#E5E2DC] bg-white px-2 py-0.5">
                      <input
                        type="text"
                        inputMode="numeric"
                        aria-label={`Pourcentage ${mat.name}`}
                        value={mat.pct}
                        onChange={(e) => updateMaterialPct(mat.slug, e.target.value)}
                        placeholder="%"
                        className="w-8 bg-transparent text-center text-xs tabular-nums text-[#111110] placeholder:text-[#8E8A82] focus:outline-none"
                      />
                      <span className="text-[11px] text-[#66635E]">%</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeMaterial(mat.slug)}
                      aria-label={`Retirer ${mat.name}`}
                      className="flex h-6 w-6 items-center justify-center rounded-full text-[#66635E] hover:bg-[#E5E2DC]/60 hover:text-[#111110]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-3 flex items-center gap-2.5 sm:max-w-xs">
              <select
                id="deposit-add-material"
                value={materialToAdd}
                onChange={(e) => addMaterial(e.target.value)}
                className="field-input"
              >
                <option value="">+ Ajouter une matière…</option>
                <optgroup label="Matières naturelles">
                  {NOBLE_MATERIALS.filter((m) => !usedSlugs.has(m.slug)).map((m) => (
                    <option key={m.slug} value={m.slug}>
                      {m.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Autres fibres">
                  {OTHER_MATERIALS.filter((m) => !usedSlugs.has(m.slug)).map((m) => (
                    <option key={m.slug} value={m.slug}>
                      {m.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Synthétiques">
                  {SYNTHETIC_MATERIALS.filter((m) => !usedSlugs.has(m.slug)).map((m) => (
                    <option key={m.slug} value={m.slug}>
                      {m.name}
                    </option>
                  ))}
                </optgroup>
              </select>
              {materialToAdd && (
                <button
                  type="button"
                  onClick={() => addMaterial(materialToAdd)}
                  className="btn-secondary shrink-0 px-3 py-2 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="deposit-city" className="field-label">
              Ville
            </label>
            <select
              id="deposit-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="field-input"
            >
              {OPEN_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="deposit-price" className="field-label">
              Prix (MAD)
            </label>
            <input
              id="deposit-price"
              type="number"
              required
              min={50}
              value={priceMad}
              onChange={(e) => setPriceMad(e.target.value)}
              placeholder="Ex. 1450"
              className="field-input"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label htmlFor="deposit-measurements" className="field-label">
              Mesures à plat (recommandé)
            </label>
            <input
              id="deposit-measurements"
              type="text"
              value={measurements}
              onChange={(e) => setMeasurements(e.target.value)}
              placeholder="Ex. Épaules 45 cm · Poitrine 53 cm · Longueur 74 cm"
              className="field-input"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label htmlFor="deposit-description" className="field-label">
              Description (entretien, défauts éventuels)
            </label>
            <textarea
              id="deposit-description"
              required
              minLength={15}
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Décrivez le tombé, la coupe et tout détail utile…"
              className="field-input"
            />
          </div>
        </div>
      </section>

      {submitMessage && (
        <div
          className={`flex flex-col gap-3 rounded-xl border px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between ${
            submitState === "done"
              ? "border-[#E5E2DC] bg-[#F2F0EB] text-[#111110]"
              : "border-[#8B2635]/30 bg-[#FDF3F4] text-[#8B2635]"
          }`}
        >
          <span className="flex items-start gap-2">
            {submitState === "done" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{submitMessage}</span>
          </span>
          {submitState === "auth_required" && (
            <Link
              href="/connexion?mode=login&next=/deposer"
              className="btn-primary shrink-0 px-4 py-2 text-xs"
            >
              Se connecter
            </Link>
          )}
          {submitState === "done" && user && (
            <Link
              href="/mon-compte"
              className="btn-secondary shrink-0 px-4 py-2 text-xs"
            >
              Mes annonces
            </Link>
          )}
        </div>
      )}

      <div className="flex flex-col items-start justify-between gap-4 border-t border-[#E5E2DC] pt-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2 text-xs text-[#66635E]">
          {allThreeDistinctUploaded ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-[#111110]" />
              <span>Photos ajoutées — vous pouvez publier.</span>
            </>
          ) : (
            <>
              <Lock className="h-4 w-4 text-[#66635E]" />
              <span>Ajoutez les 3 photos pour publier.</span>
            </>
          )}
        </div>

        <button
          type="submit"
          disabled={!allThreeDistinctUploaded || submitState === "submitting"}
          className="btn-primary w-full sm:w-auto"
        >
          {submitState === "submitting" ? "Envoi…" : "Publier l’annonce"}
        </button>
      </div>
    </form>
  );
}
