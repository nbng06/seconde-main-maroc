"use client";

import { useState, type FormEvent } from "react";
import { MapPin, Check } from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase/client";

export function CityWaitlistCard({ city }: { city: string }) {
  const [whatsapp, setWhatsapp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const cleaned = whatsapp.trim();
    if (cleaned.length < 8) {
      setError("Veuillez saisir un numéro WhatsApp valide.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = getSupabaseClient();
      if (supabase) {
        const { error: dbError } = await supabase
          .from("city_waitlist")
          .insert({ city, whatsapp_number: cleaned });
        if (dbError && !dbError.message.toLowerCase().includes("duplicate")) {
          throw dbError;
        }
      }
      setSubmitted(true);
    } catch {
      setError("Impossible d'enregistrer votre demande pour le moment.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="border border-[#C6BCAA] bg-[#FCFAF6] p-6 md:p-8">
      <div className="flex items-start gap-3">
        <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#8C6D46]" strokeWidth={1.5} />
        <div className="w-full">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#8C6D46]">
            Ouverture prochaine
          </p>
          <h3 className="mt-1 font-serif text-2xl text-[#1C1917]">
            Bientôt disponible à {city}
          </h3>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#655D54]">
            La plateforme est actuellement ouverte à Casablanca et Rabat afin de
            garantir le contrôle qualité. Laissez votre WhatsApp pour être averti
            dès l’ouverture à {city}.
          </p>

          {submitted ? (
            <div className="mt-5 inline-flex items-center gap-2 border border-[#4A5240]/40 bg-[#EFEAE0] px-4 py-2.5 text-sm text-[#1C1917]">
              <Check className="h-4 w-4 text-[#4A5240]" strokeWidth={1.8} />
              Merci — vous serez prévenu en priorité sur WhatsApp à l’ouverture
              de {city}.
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="Ex. +212 6 00 00 00 00"
                className="field-input sm:max-w-xs"
                required
              />
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary shrink-0"
              >
                {submitting ? "Enregistrement..." : "M’avertir à l’ouverture"}
              </button>
            </form>
          )}
          {error && <p className="mt-2 text-xs text-[#8B2635]">{error}</p>}
        </div>
      </div>
    </div>
  );
}
