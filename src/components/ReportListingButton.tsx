"use client";

import { useEffect, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { Flag, X, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/lib/use-auth";
import { getSupabaseClient } from "@/lib/supabase/client";

const REASONS = [
  "Suspicion de contrefaçon",
  "Photos d’étiquettes absentes ou floues",
  "Description ou matière trompeuse",
  "Article déjà vendu / indisponible",
  "Autre problème",
];

export function ReportListingButton({ listingId }: { listingId: string }) {
  const pathname = usePathname();
  const { user, openAuthPrompt } = useAuth();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function handleOpen() {
    if (!user) {
      openAuthPrompt({
        title: "Connectez-vous pour signaler",
        description:
          "Pour garantir des signalements fiables et éviter les abus, cette action est réservée aux comptes connectés.",
        next: pathname || "/",
      });
      return;
    }
    setSent(false);
    setError(null);
    setOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) {
      setOpen(false);
      openAuthPrompt({
        title: "Connectez-vous pour signaler",
        description:
          "Pour garantir des signalements fiables et éviter les abus, cette action est réservée aux comptes connectés.",
        next: pathname || "/",
      });
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const supabase = getSupabaseClient();
      if (supabase) {
        const { error: err } = await supabase.from("listing_reports").insert({
          listing_ref: listingId,
          reporter_id: user.id,
          reason,
          details: details.trim() || null,
        });
        if (err) throw err;
      }
      setSent(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible d’envoyer le signalement."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 py-2 text-xs text-[#66635E] transition-colors hover:text-[#111110]"
      >
        <Flag className="h-3.5 w-3.5" strokeWidth={1.6} />
        Signaler cette annonce
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111110]/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Signaler cette annonce"
          onClick={() => setOpen(false)}
        >
          <div
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-[#E5E2DC] bg-white p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-[#111110]">
                Signaler l’annonce
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[#66635E] hover:text-[#111110]"
                aria-label="Fermer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {sent ? (
              <div className="mt-5 space-y-4">
                <div className="flex items-start gap-2.5 rounded-xl border border-[#E5E2DC] bg-[#F2F0EB] p-4 text-sm text-[#111110]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Merci, votre signalement a bien été enregistré et sera
                    examiné par notre équipe.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="btn-primary w-full"
                >
                  Fermer
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <div>
                  <label htmlFor="report-reason" className="field-label">
                    Motif
                  </label>
                  <select
                    id="report-reason"
                    required
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="field-input"
                  >
                    {REASONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="report-details" className="field-label">
                    Précisions (optionnel)
                  </label>
                  <textarea
                    id="report-details"
                    rows={3}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Expliquez brièvement le souci constaté…"
                    className="field-input"
                  />
                </div>

                {error && <p className="text-xs text-[#8B2635]">{error}</p>}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="btn-secondary px-4 py-2 text-xs"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary px-5 py-2 text-xs"
                  >
                    {submitting ? "Envoi…" : "Envoyer"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
