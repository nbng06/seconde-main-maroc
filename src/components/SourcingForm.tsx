"use client";

import { useState, type FormEvent } from "react";
import { MessageCircle, CheckCircle2, AlertCircle } from "lucide-react";
import {
  ALL_CITIES_MOROCCO,
  FEATURED_BRANDS,
  NOBLE_MATERIALS,
} from "@/lib/taxonomy";
import { buildSourcingWhatsAppUrl } from "@/lib/whatsapp";
import { getSupabaseClient } from "@/lib/supabase/client";

export function SourcingForm() {
  const [fullName, setFullName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [city, setCity] = useState("Casablanca");
  const [department, setDepartment] = useState<"homme" | "femme">("homme");
  const [brandName, setBrandName] = useState("Boggi Milano");
  const [pieceDescription, setPieceDescription] = useState("");
  const [materialSlug, setMaterialSlug] = useState("laine");
  const [sizeLabel, setSizeLabel] = useState("");
  const [budgetMad, setBudgetMad] = useState("1500");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const budget = Number(budgetMad);
    if (!Number.isFinite(budget) || budget < 500) {
      setError("Le budget minimum pour le sourcing sur mesure Europe est de 500 MAD.");
      return;
    }

    setSubmitting(true);
    try {
      const matName =
        NOBLE_MATERIALS.find((m) => m.slug === materialSlug)?.name ?? materialSlug;

      const supabase = getSupabaseClient();
      if (supabase) {
        await supabase.from("sourcing_requests").insert({
          full_name: fullName.trim(),
          whatsapp_number: whatsappNumber.trim(),
          city,
          department,
          brand_name: brandName.trim(),
          piece_description: pieceDescription.trim(),
          material_slug: materialSlug,
          size_label: sizeLabel.trim(),
          budget_mad: budget,
          notes: notes.trim() || null,
        });
      }

      const url = buildSourcingWhatsAppUrl({
        fullName: fullName.trim(),
        city,
        department,
        brandName: brandName.trim(),
        pieceDescription: pieceDescription.trim(),
        material: matName,
        sizeLabel: sizeLabel.trim(),
        budgetMad: budget,
        notes,
      });
      setWhatsappUrl(url);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch {
      setError("Impossible d’enregistrer votre demande. Réessayez dans un instant.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-[#DFD8CB] bg-[#FCFAF6] p-6 md:p-10"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="sourcing-name" className="field-label">
            Nom complet
          </label>
          <input
            id="sourcing-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Ex. Youssef Bennani"
            className="field-input"
          />
        </div>

        <div>
          <label htmlFor="sourcing-phone" className="field-label">
            Votre numéro WhatsApp
          </label>
          <input
            id="sourcing-phone"
            type="tel"
            required
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            placeholder="Ex. +212 6 00 00 00 00"
            className="field-input"
          />
        </div>

        <div>
          <label htmlFor="sourcing-city" className="field-label">
            Ville au Maroc
          </label>
          <select
            id="sourcing-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="field-input"
          >
            {ALL_CITIES_MOROCCO.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="sourcing-dept" className="field-label">
            Rayon
          </label>
          <select
            id="sourcing-dept"
            value={department}
            onChange={(e) => setDepartment(e.target.value as "homme" | "femme")}
            className="field-input"
          >
            <option value="homme">Homme</option>
            <option value="femme">Femme</option>
          </select>
        </div>

        <div>
          <label htmlFor="sourcing-brand" className="field-label">
            Marque souhaitée
          </label>
          <input
            id="sourcing-brand"
            list="brands-suggestions"
            type="text"
            required
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            placeholder="Ex. Max Mara, Loro Piana, Ralph Lauren"
            className="field-input"
          />
          <datalist id="brands-suggestions">
            {FEATURED_BRANDS.map((b) => (
              <option key={b.slug} value={b.name} />
            ))}
          </datalist>
        </div>

        <div>
          <label htmlFor="sourcing-material" className="field-label">
            Matière noble souhaitée
          </label>
          <select
            id="sourcing-material"
            value={materialSlug}
            onChange={(e) => setMaterialSlug(e.target.value)}
            className="field-input"
          >
            {NOBLE_MATERIALS.map((m) => (
              <option key={m.slug} value={m.slug}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="sourcing-piece" className="field-label">
            Pièce recherchée
          </label>
          <input
            id="sourcing-piece"
            type="text"
            required
            value={pieceDescription}
            onChange={(e) => setPieceDescription(e.target.value)}
            placeholder="Ex. Blazer croisé bleu marine"
            className="field-input"
          />
        </div>

        <div>
          <label htmlFor="sourcing-size" className="field-label">
            Taille exacte
          </label>
          <input
            id="sourcing-size"
            type="text"
            required
            value={sizeLabel}
            onChange={(e) => setSizeLabel(e.target.value)}
            placeholder="Ex. 50 / L / 42 EU"
            className="field-input"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="sourcing-budget" className="field-label">
            Budget maximum (MAD — minimum 500 MAD)
          </label>
          <input
            id="sourcing-budget"
            type="number"
            required
            min={500}
            step={50}
            value={budgetMad}
            onChange={(e) => setBudgetMad(e.target.value)}
            className="field-input"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="sourcing-notes" className="field-label">
            Précisions (coupe, teinte, mesures, urgence)
          </label>
          <textarea
            id="sourcing-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex. Revers larges, boutons corne, longueur veste 74 cm max…"
            className="field-input"
          />
        </div>
      </div>

      {error && (
        <div className="mt-5 flex items-center gap-2 border border-[#8B2635]/40 bg-[#FDF3F4] px-4 py-3 text-sm text-[#8B2635]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {whatsappUrl && (
        <div className="mt-5 flex flex-col gap-3 border border-[#4A5240]/40 bg-[#EFEAE0] px-4 py-4 text-sm text-[#1C1917] sm:flex-row sm:items-center sm:justify-between">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4A5240]" />
            Demande enregistrée. Si WhatsApp ne s’est pas ouvert, cliquez ici :
          </span>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary shrink-0 px-4 py-2 text-[10px]"
          >
            Ouvrir WhatsApp
          </a>
        </div>
      )}

      <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-[#DFD8CB] pt-6 sm:flex-row sm:items-center">
        <p className="text-xs text-[#655D54]">
          Budget minimum 500 MAD · Réponse sous 24h via WhatsApp.
        </p>
        <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
          <MessageCircle className="h-4 w-4" strokeWidth={1.6} />
          {submitting
            ? "Enregistrement…"
            : "Envoyer ma recherche sur WhatsApp"}
        </button>
      </div>
    </form>
  );
}
