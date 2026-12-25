"use client";

import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { Upload, CheckCircle2, AlertCircle, X, Lock } from "lucide-react";
import {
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
  formatBytes,
  type CompressedPhotoResult,
} from "@/lib/image-compression";
import { STORAGE_BUCKET, getSupabaseClient } from "@/lib/supabase/client";

type PhotoSlotKey = "front" | "brand_tag" | "composition_tag";

const PHOTO_SLOTS: Array<{
  key: PhotoSlotKey;
  index: number;
  label: string;
  helper: string;
}> = [
  {
    key: "front",
    index: 1,
    label: "Article de face",
    helper: "Lumière naturelle, pièce entière bien à plat ou sur cintre.",
  },
  {
    key: "brand_tag",
    index: 2,
    label: "Étiquette de marque et taille",
    helper: "Gros plan lisible sur la griffe et la taille officielle.",
  },
  {
    key: "composition_tag",
    index: 3,
    label: "Étiquette de composition",
    helper: "Pourcentages de matières nobles nettement lisibles.",
  },
];

export function DepositForm() {
  const [department, setDepartment] = useState<"homme" | "femme">("homme");
  const [categorySlug, setCategorySlug] = useState("homme-vetements");
  const [brandSlug, setBrandSlug] = useState("ralph-lauren");
  const [materialSlug, setMaterialSlug] = useState("cachemire");
  const [compositionPct, setCompositionPct] = useState("100");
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
  const [submitState, setSubmitState] = useState<"idle" | "submitting" | "done" | "error">("idle");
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
        setSlotError(
          "Chaque emplacement exige une photo distincte (vous avez déjà utilisé ce fichier)."
        );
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
      setSlotError("Impossible de compresser cette image. Utilisez un JPG, PNG ou WebP valide.");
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
      setSubmitMessage(
        "Vous devez charger 3 photos distinctes (article, étiquette marque, étiquette composition)."
      );
      return;
    }

    setSubmitState("submitting");
    setSubmitMessage(null);

    try {
      const supabase = getSupabaseClient();
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          setSubmitState("done");
          setSubmitMessage(
            "Vos 3 photos ont été compressées en WebP (≤ 1200px) et validées. Connectez un compte Supabase Auth pour enregistrer définitivement l’annonce dans la base."
          );
          return;
        }

        const stamp = Date.now();
        const uploadSlot = async (key: PhotoSlotKey) => {
          const item = photos[key]!;
          const path = `${user.id}/${stamp}-${key}.webp`;
          const { error: uploadError } = await supabase.storage
            .from(STORAGE_BUCKET)
            .upload(path, item.file, { contentType: "image/webp", upsert: false });
          if (uploadError) throw uploadError;
          return supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl;
        };

        await Promise.all([
          uploadSlot("front"),
          uploadSlot("brand_tag"),
          uploadSlot("composition_tag"),
        ]);
      }

      setSubmitState("done");
      setSubmitMessage(
        "Dépôt validé : les 3 photos preuves distinctes ont été optimisées en WebP (≤ 1200px) et prêtes pour modération avant mise en ligne."
      );
    } catch {
      setSubmitState("error");
      setSubmitMessage(
        "Une erreur est survenue lors de l’envoi vers Supabase Storage."
      );
    }
  }

  const uploadedCount = Object.values(photos).filter(Boolean).length;

  return (
    <form onSubmit={handleSubmit} className="space-y-10">
      {/* Étape 1 : Les 3 photos preuves obligatoires */}
      <section className="border border-[#DFD8CB] bg-[#FCFAF6] p-6 md:p-8">
        <div className="flex flex-col justify-between gap-2 border-b border-[#DFD8CB] pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#8C6D46]">
              Étape 1 · Contrôle d’authenticité
            </p>
            <h2 className="mt-1 font-serif text-3xl text-[#1C1917]">
              3 photos preuves obligatoires
            </h2>
          </div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#655D54]">
            {uploadedCount}/3 chargées · WebP max 1200px
          </p>
        </div>

        <p className="mt-4 text-sm text-[#655D54]">
          Chaque photo est automatiquement compressée et convertie en{" "}
          <strong className="font-medium text-[#1C1917]">WebP (1200px max)</strong>{" "}
          dans votre navigateur avant l’envoi. Le bouton de publication reste
          verrouillé tant que les 3 photos distinctes ne sont pas présentes.
        </p>

        {slotError && (
          <div className="mt-4 flex items-center gap-2 border border-[#8B2635]/40 bg-[#FDF3F4] px-4 py-3 text-sm text-[#8B2635]">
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
                className="flex flex-col border border-[#C6BCAA] bg-[#F7F4EE] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#8C6D46]">
                    Photo {slot.index} · Obligatoire
                  </span>
                  {photo && (
                    <button
                      type="button"
                      onClick={() => removePhoto(slot.key)}
                      className="text-[#655D54] hover:text-[#1C1917]"
                      aria-label={`Supprimer ${slot.label}`}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <p className="mt-1 font-serif text-lg text-[#1C1917]">
                  {slot.label}
                </p>
                <p className="mt-0.5 text-xs text-[#655D54]">{slot.helper}</p>

                {photo ? (
                  <div className="mt-4 space-y-2.5">
                    <div className="relative aspect-[4/5] overflow-hidden border border-[#DFD8CB]">
                      <img
                        src={photo.previewUrl}
                        alt={slot.label}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#4A5240]">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        WebP prêt
                      </span>
                      <span>
                        {formatBytes(photo.originalBytes)} →{" "}
                        <strong>{formatBytes(photo.compressedBytes)}</strong>
                        {photo.reductionPercent > 0
                          ? ` (-${photo.reductionPercent}%)`
                          : ""}
                      </span>
                    </div>
                  </div>
                ) : (
                  <label className="mt-4 flex aspect-[4/5] cursor-pointer flex-col items-center justify-center border border-dashed border-[#8C6D46]/60 bg-[#FCFAF6] px-4 text-center transition-colors hover:border-[#1C1917]">
                    <Upload className="h-6 w-6 text-[#8C6D46]" strokeWidth={1.4} />
                    <span className="mt-3 text-xs font-medium uppercase tracking-[0.14em] text-[#1C1917]">
                      {isLoading ? "Compression WebP…" : "Choisir une photo"}
                    </span>
                    <span className="mt-1 text-[11px] text-[#655D54]">
                      JPG, PNG ou WebP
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

      {/* Étape 2 : Informations de la pièce */}
      <section className="border border-[#DFD8CB] bg-[#FCFAF6] p-6 md:p-8">
        <div className="border-b border-[#DFD8CB] pb-5">
          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#8C6D46]">
            Étape 2 · Fiche technique
          </p>
          <h2 className="mt-1 font-serif text-3xl text-[#1C1917]">
            Détails de la pièce
          </h2>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2 lg:col-span-3">
            <label htmlFor="deposit-title" className="field-label">
              Titre de l’annonce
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
                const next = e.target.value as "homme" | "femme";
                setDepartment(next);
                setCategorySlug(
                  next === "homme" ? "homme-vetements" : "femme-vetements"
                );
              }}
              className="field-input"
            >
              <option value="homme">Homme</option>
              <option value="femme">Femme</option>
            </select>
          </div>

          <div>
            <label htmlFor="deposit-category" className="field-label">
              Catégorie
            </label>
            <select
              id="deposit-category"
              value={categorySlug}
              onChange={(e) => setCategorySlug(e.target.value)}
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
            <label htmlFor="deposit-material" className="field-label">
              Matière principale
            </label>
            <select
              id="deposit-material"
              value={materialSlug}
              onChange={(e) => setMaterialSlug(e.target.value)}
              className="field-input"
            >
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
            <label htmlFor="deposit-pct" className="field-label">
              % sur l’étiquette
            </label>
            <input
              id="deposit-pct"
              type="number"
              min={1}
              max={100}
              value={compositionPct}
              onChange={(e) => setCompositionPct(e.target.value)}
              className="field-input"
            />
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
            <label htmlFor="deposit-city" className="field-label">
              Ville (ouvertes au lancement)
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
              Prix demandé (MAD)
            </label>
            <input
              id="deposit-price"
              type="number"
              required
              min={100}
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
              Description honnête (entretien, défauts éventuels)
            </label>
            <textarea
              id="deposit-description"
              required
              minLength={15}
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Décrivez le tombé, la provenance, le soin apporté et tout défaut même minime…"
              className="field-input"
            />
          </div>
        </div>
      </section>

      {submitMessage && (
        <div
          className={`flex items-start gap-2 border px-4 py-3 text-sm ${
            submitState === "done"
              ? "border-[#4A5240]/40 bg-[#EFEAE0] text-[#1C1917]"
              : "border-[#8B2635]/40 bg-[#FDF3F4] text-[#8B2635]"
          }`}
        >
          {submitState === "done" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4A5240]" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{submitMessage}</span>
        </div>
      )}

      <div className="flex flex-col items-start justify-between gap-4 border-t border-[#DFD8CB] pt-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2 text-xs text-[#655D54]">
          {allThreeDistinctUploaded ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-[#4A5240]" />
              <span>3 photos preuves distinctes validées — publication débloquée.</span>
            </>
          ) : (
            <>
              <Lock className="h-4 w-4 text-[#8C6D46]" />
              <span>
                Ajoutez les 3 photos obligatoires distinctes pour débloquer la
                publication.
              </span>
            </>
          )}
        </div>

        <button
          type="submit"
          disabled={!allThreeDistinctUploaded || submitState === "submitting"}
          className="btn-primary w-full sm:w-auto"
        >
          {submitState === "submitting"
            ? "Envoi en cours…"
            : "Publier l’annonce"}
        </button>
      </div>
    </form>
  );
}
