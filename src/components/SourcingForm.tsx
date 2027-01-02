"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Lock, MessageCircle, CheckCircle2 } from "lucide-react";
import { ALL_CITIES_MOROCCO } from "@/lib/taxonomy";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/use-auth";

const DEFAULT_WHATSAPP =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/[^0-9]/g, "") ||
  "33646371007";

const QUICK_TEMPLATES = [
  {
    label: "Chemise Oxford",
    text: "Chemise Polo Ralph Lauren en coton Oxford, coupe Custom Fit, couleur blanche.",
  },
  {
    label: "Pull cachemire",
    text: "Pull 100 % cachemire (col rond ou demi-zip), couleur neutre (marine, gris ou camel).",
  },
  {
    label: "Sneakers",
    text: "Paire de sneakers On ou New Balance en très bon état, coloris clair.",
  },
  {
    label: "Pantalon laine",
    text: "Pantalon à pinces 100 % laine (Hugo Boss, Boggi Milano ou équivalent), gris anthracite ou marine.",
  },
];

export function SourcingForm() {
  const { user, profile, firstName, openAuthPrompt } = useAuth();
  const [name, setName] = useState("");
  const [city, setCity] = useState("Casablanca");
  const [request, setRequest] = useState("");
  const [measurements, setMeasurements] = useState("");
  const [budget, setBudget] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user && firstName && !name) {
      setName(firstName);
    }
    if (profile?.city) {
      setCity(profile.city);
    }
  }, [user, firstName, profile?.city]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) {
      openAuthPrompt({
        title: "Connectez-vous pour envoyer votre demande",
        description:
          "Créez un compte gratuitement ou connectez-vous pour confier une recherche sur mesure et la suivre dans votre espace.",
      });
      return;
    }

    setSubmitting(true);

    try {
      const supabase = getSupabaseClient();
      if (supabase) {
        const numericBudget = Number(budget.replace(/[^0-9]/g, "")) || 500;
        await supabase.from("sourcing_requests").insert({
          requester_id: user.id,
          full_name: name.trim(),
          whatsapp_number: profile?.phone_number || "via_whatsapp",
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
            Prénom <span className="text-[#8B2635]">*</span>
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
            Ville <span className="text-[#8B2635]">*</span>
          </label>
          <select
            id="sourcing-city"
            required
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
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="sourcing-request" className="field-label mb-0">
              Votre recherche (marque, modèle, matière, couleur…) <span className="text-[#8B2635]">*</span>
            </label>
          </div>
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {QUICK_TEMPLATES.map((tpl) => (
              <button
                key={tpl.label}
                type="button"
                onClick={() => setRequest(tpl.text)}
                className="rounded-full border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-1 text-[11px] text-[#4F4C47] transition-colors hover:border-[#111110] hover:text-[#111110]"
              >
                + {tpl.label}
              </button>
            ))}
          </div>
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
            placeholder="Ex. 550 MAD"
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
          {user
            ? "La suite de la recherche se passe directement sur WhatsApp."
            : "Un compte gratuit est requis pour envoyer votre demande et la suivre."}
        </p>
        {user ? (
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full sm:w-auto"
          >
            <MessageCircle className="h-4 w-4" strokeWidth={1.6} />
            {submitting ? "Ouverture…" : "Envoyer sur WhatsApp"}
          </button>
        ) : (
          <button
            type="button"
            onClick={() =>
              openAuthPrompt({
                title: "Connectez-vous pour envoyer votre demande",
                description:
                  "Créez un compte gratuitement ou connectez-vous pour confier une recherche sur mesure et la suivre dans votre espace.",
              })
            }
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#C9C4BA] bg-[#F2F0EB] px-6 py-3 text-xs font-medium text-[#4F4C47] transition-colors hover:border-[#111110] hover:text-[#111110] sm:w-auto"
          >
            <Lock className="h-4 w-4" strokeWidth={1.6} />
            Se connecter pour envoyer
          </button>
        )}
      </div>
    </form>
  );
}
