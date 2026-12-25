"use client";

import { useState, type FormEvent } from "react";
import { MessageCircle, CheckCircle2 } from "lucide-react";
import { ALL_CITIES_MOROCCO } from "@/lib/taxonomy";
import { getSupabaseClient } from "@/lib/supabase/client";

const DEFAULT_WHATSAPP =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/[^0-9]/g, "") ||
  "212600000000";

export function SourcingForm() {
  const [name, setName] = useState("");
  const [city, setCity] = useState("Casablanca");
  const [request, setRequest] = useState("");
  const [measurements, setMeasurements] = useState("");
  const [budget, setBudget] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const supabase = getSupabaseClient();
      if (supabase) {
        const numericBudget = Number(budget.replace(/[^0-9]/g, "")) || 500;
        await supabase.from("sourcing_requests").insert({
          full_name: name.trim(),
          whatsapp_number: "via_whatsapp",
          city,
          department: "homme",
          brand_name: "Demande libre",
          piece_description: request.trim(),
          material_slug: "non_precise",
          size_label: measurements.trim() || "À préciser",
          budget_mad: Math.max(500, numericBudget),
        });
      }

      const lines = [
        `Bonjour Sahla,`,
        `Je m’appelle ${name.trim()} (${city}).`,
        ``,
        `Voici ce que je recherche :`,
        request.trim(),
      ];
      if (measurements.trim()) {
        lines.push(``, `Taille / pointure / mesures : ${measurements.trim()}`);
      }
      if (budget.trim()) {
        lines.push(`Budget indicatif : ${budget.trim()}`);
      }

      const url = `https://wa.me/${DEFAULT_WHATSAPP}?text=${encodeURIComponent(
        lines.join("\n")
      )}`;
      setWhatsappUrl(url);
      window.open(url, "_blank", "noopener,noreferrer");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#E5E2DC] bg-white p-6 md:p-8"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="sourcing-name" className="field-label">
            Prénom
          </label>
          <input
            id="sourcing-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex. Youssef"
            className="field-input"
          />
        </div>

        <div>
          <label htmlFor="sourcing-city" className="field-label">
            Ville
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

        <div className="sm:col-span-2">
          <label htmlFor="sourcing-request" className="field-label">
            Votre recherche (marque, modèle, matière, couleur…)
          </label>
          <textarea
            id="sourcing-request"
            required
            rows={4}
            value={request}
            onChange={(e) => setRequest(e.target.value)}
            placeholder="Ex. Chemise Polo Ralph Lauren en coton Oxford, coupe Custom Fit, blanche avec le logo multicolore, en taille M."
            className="field-input"
          />
        </div>

        <div>
          <label htmlFor="sourcing-size" className="field-label">
            Taille, pointure ou mesures
          </label>
          <input
            id="sourcing-size"
            type="text"
            required
            value={measurements}
            onChange={(e) => setMeasurements(e.target.value)}
            placeholder="Ex. M · Épaules 45 cm · Longueur 75 cm"
            className="field-input"
          />
        </div>

        <div>
          <label htmlFor="sourcing-budget" className="field-label">
            Budget indicatif
          </label>
          <input
            id="sourcing-budget"
            type="text"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="Ex. 500 MAD ou 50 €"
            className="field-input"
          />
        </div>
      </div>

      {whatsappUrl && (
        <div className="mt-5 flex flex-col gap-3 rounded-xl border border-[#E5E2DC] bg-[#F2F0EB] px-4 py-3 text-xs text-[#111110] sm:flex-row sm:items-center sm:justify-between">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Message prêt. Si WhatsApp ne s’est pas ouvert :
          </span>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary px-4 py-1.5 text-xs"
          >
            Ouvrir WhatsApp
          </a>
        </div>
      )}

      <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-[#E5E2DC] pt-6 sm:flex-row sm:items-center">
        <p className="text-xs text-[#66635E]">
          La suite de la recherche se passe directement sur WhatsApp.
        </p>
        <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
          <MessageCircle className="h-4 w-4" strokeWidth={1.6} />
          {submitting ? "Ouverture…" : "Envoyer sur WhatsApp"}
        </button>
      </div>
    </form>
  );
}
