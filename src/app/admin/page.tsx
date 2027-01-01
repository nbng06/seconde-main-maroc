"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Flag,
  Lock,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useAuth } from "@/lib/use-auth";
import { getSupabaseClient } from "@/lib/supabase/client";
import { CONDITION_MAP, formatMad } from "@/lib/taxonomy";
import { isUuid } from "@/lib/favorites";
import type { CompositionEntry, ConditionCode, ListingStatus } from "@/lib/types";

type TabKey = "listings" | "sourcing" | "reports" | "waitlist";

interface AdminListing {
  id: string;
  title: string;
  description: string;
  condition: ConditionCode;
  size_label: string;
  measurements: string | null;
  color: string | null;
  composition_percentage: number | null;
  composition_details: CompositionEntry[] | null;
  price_mad: number;
  city: string;
  photo_front_url: string;
  photo_brand_tag_url: string;
  photo_composition_tag_url: string;
  status: ListingStatus;
  moderation_reason: string | null;
  moderation_note: string | null;
  reviewed_at: string | null;
  created_at: string;
  profiles?: { full_name?: string | null; username?: string | null } | null;
  brands?: { name?: string | null } | null;
  primary_material?: { name?: string | null } | null;
}

const CORRECTION_PRESETS = [
  "Étiquette de marque floue ou manquante",
  "Étiquette de composition illisible",
  "Photo principale insuffisante",
  "Composition différente de l’étiquette",
  "Taille ou catégorie à corriger",
  "Autre",
] as const;

const REJECTION_PRESETS = [
  "Éléments insuffisants pour confirmer la conformité",
  "Marque ou modèle non vérifiable",
  "Article hors périmètre Sahla",
  "État non conforme aux critères de publication",
  "Autre",
] as const;

interface AdminSourcingRequest {
  id: string;
  full_name: string;
  city: string;
  piece_description: string;
  size_label: string;
  budget_mad: number;
  status: "new" | "in_progress" | "sourced" | "closed";
  created_at: string;
}

interface AdminReport {
  id: string;
  listing_ref: string;
  reason: string;
  details: string | null;
  status: "open" | "reviewed" | "resolved" | "dismissed";
  created_at: string;
}

interface AdminWaitlistRow {
  id: string;
  city: string;
  whatsapp_number: string;
  created_at: string;
}

const LISTING_STATUS_LABEL: Record<string, string> = {
  pending_review: "En attente",
  changes_requested: "À corriger",
  active: "En ligne",
  reserved: "Réservée",
  sold: "Vendue",
  archived: "Refusée / Archivée",
  draft: "Brouillon",
};

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("fr-MA", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

function formatComposition(item: AdminListing): string {
  if (Array.isArray(item.composition_details) && item.composition_details.length > 0) {
    return item.composition_details
      .map((c) => (c.pct ? `${c.pct} % ${c.name}` : c.name))
      .join(" · ");
  }
  const base = item.primary_material?.name || "—";
  return item.composition_percentage ? `${item.composition_percentage} % ${base}` : base;
}

export default function AdminPage() {
  const { user, profile, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<TabKey>("listings");
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [listings, setListings] = useState<AdminListing[]>([]);
  const [sourcing, setSourcing] = useState<AdminSourcingRequest[]>([]);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [waitlist, setWaitlist] = useState<AdminWaitlistRow[]>([]);

  const [modModal, setModModal] = useState<{
    item: AdminListing;
    action: "changes_requested" | "archived";
  } | null>(null);
  const [modReason, setModReason] = useState("");
  const [modNote, setModNote] = useState("");
  const [modSaving, setModSaving] = useState(false);

  const isAdmin = Boolean(user && profile?.is_admin);

  const loadAll = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase || !isAdmin) return;
    setLoadingData(true);
    setError(null);
    try {
      const [lRes, sRes, rRes, wRes] = await Promise.all([
        supabase
          .from("listings")
          .select(
            "id, title, description, condition, size_label, measurements, color, composition_percentage, composition_details, price_mad, city, photo_front_url, photo_brand_tag_url, photo_composition_tag_url, status, moderation_reason, moderation_note, reviewed_at, created_at, profiles:seller_id (full_name, username), brands:brand_id (name), primary_material:primary_material_id (name)"
          )
          .order("created_at", { ascending: false }),
        supabase
          .from("sourcing_requests")
          .select("id, full_name, city, piece_description, size_label, budget_mad, status, created_at")
          .order("created_at", { ascending: false }),
        supabase
          .from("listing_reports")
          .select("id, listing_ref, reason, details, status, created_at")
          .order("created_at", { ascending: false }),
        supabase
          .from("city_waitlist")
          .select("id, city, whatsapp_number, created_at")
          .order("created_at", { ascending: false }),
      ]);

      if (lRes.error) throw lRes.error;
      setListings((lRes.data ?? []) as unknown as AdminListing[]);
      setSourcing((sRes.data ?? []) as AdminSourcingRequest[]);
      setReports((rRes.data ?? []) as AdminReport[]);
      setWaitlist((wRes.data ?? []) as AdminWaitlistRow[]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Impossible de charger les données admin."
      );
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      void loadAll();
    }
  }, [isAdmin, loadAll]);

  function openModerationModal(
    item: AdminListing,
    action: "changes_requested" | "archived"
  ) {
    setModModal({ item, action });
    setModReason(
      action === "changes_requested"
        ? CORRECTION_PRESETS[0]
        : REJECTION_PRESETS[0]
    );
    setModNote("");
  }

  async function confirmModeration() {
    if (!modModal) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;
    setModSaving(true);
    const now = new Date().toISOString();
    const { error: err } = await supabase
      .from("listings")
      .update({
        status: modModal.action,
        moderation_reason: modReason.trim(),
        moderation_note: modNote.trim() || null,
        reviewed_at: now,
      })
      .eq("id", modModal.item.id);
    setModSaving(false);
    if (!err) {
      setListings((prev) =>
        prev.map((l) =>
          l.id === modModal.item.id
            ? {
                ...l,
                status: modModal.action,
                moderation_reason: modReason.trim(),
                moderation_note: modNote.trim() || null,
                reviewed_at: now,
              }
            : l
        )
      );
      setModModal(null);
    } else {
      setError(err.message);
    }
  }

  async function setListingStatus(id: string, status: ListingStatus) {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const now = new Date().toISOString();
    const patch =
      status === "active"
        ? {
            status,
            moderation_reason: null,
            moderation_note: null,
            reviewed_at: now,
          }
        : { status, reviewed_at: now };
    const { error: err } = await supabase
      .from("listings")
      .update(patch)
      .eq("id", id);
    if (!err) {
      setListings((prev) =>
        prev.map((l) => (l.id === id ? { ...l, ...patch } : l))
      );
    } else {
      setError(err.message);
    }
  }

  async function deleteListing(id: string) {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { error: err } = await supabase.from("listings").delete().eq("id", id);
    if (!err) {
      setListings((prev) => prev.filter((l) => l.id !== id));
    }
  }

  async function setSourcingStatus(
    id: string,
    status: AdminSourcingRequest["status"]
  ) {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { error: err } = await supabase
      .from("sourcing_requests")
      .update({ status })
      .eq("id", id);
    if (!err) {
      setSourcing((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    }
  }

  async function setReportStatus(id: string, status: AdminReport["status"]) {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { error: err } = await supabase
      .from("listing_reports")
      .update({ status })
      .eq("id", id);
    if (!err) {
      setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    }
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-16 text-sm text-[#66635E] md:px-8">
        Chargement…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-5 py-20 text-center">
        <div className="rounded-2xl border border-[#E5E2DC] bg-white p-10">
          <Lock className="mx-auto h-6 w-6 text-[#111110]" strokeWidth={1.5} />
          <h1 className="mt-4 font-serif text-3xl text-[#111110]">Administration</h1>
          <p className="mt-2 text-sm text-[#66635E]">
            Connectez-vous avec votre compte administrateur.
          </p>
          <Link
            href="/connexion?mode=login&next=/admin"
            className="btn-primary mt-6 w-full justify-center"
          >
            Se connecter
          </Link>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-5 py-20 text-center">
        <div className="rounded-2xl border border-[#E5E2DC] bg-white p-10">
          <Lock className="mx-auto h-6 w-6 text-[#8B2635]" strokeWidth={1.5} />
          <h1 className="mt-4 font-serif text-3xl text-[#111110]">Accès réservé</h1>
          <p className="mt-2 text-sm text-[#66635E]">
            Cet espace est réservé à l’administration de Sahla.
          </p>
          <Link href="/" className="btn-secondary mt-6 w-full justify-center">
            Retour à l’accueil
          </Link>
        </div>
      </div>
    );
  }

  const pendingCount = listings.filter((l) => l.status === "pending_review").length;
  const newSourcingCount = sourcing.filter((s) => s.status === "new").length;
  const openReportsCount = reports.filter((r) => r.status === "open").length;

  const priority: Record<string, number> = {
    pending_review: 0,
    changes_requested: 1,
    active: 2,
    reserved: 3,
    sold: 4,
    archived: 5,
    draft: 6,
  };
  const sortedListings = [...listings].sort((a, b) => {
    const diff = (priority[a.status] ?? 9) - (priority[b.status] ?? 9);
    if (diff !== 0) return diff;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:px-8 md:py-14 space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E2DC] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#66635E]">
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.7} />
            Administration
          </p>
          <h1 className="mt-1 font-serif text-4xl text-[#111110]">
            Modération Sahla
          </h1>
        </div>
        <button
          type="button"
          onClick={() => void loadAll()}
          disabled={loadingData}
          className="btn-secondary self-start px-4 py-2 text-xs sm:self-auto"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`}
            strokeWidth={1.6}
          />
          Actualiser
        </button>
      </div>

      {/* Onglets */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {[
          { key: "listings" as TabKey, label: `Annonces (${pendingCount} en attente)`, icon: Clock },
          { key: "sourcing" as TabKey, label: `Sourcing (${newSourcingCount})`, icon: Sparkles },
          { key: "reports" as TabKey, label: `Signalements (${openReportsCount})`, icon: Flag },
          { key: "waitlist" as TabKey, label: `Villes (${waitlist.length})`, icon: MapPin },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                active
                  ? "bg-[#111110] text-[#FAF9F6]"
                  : "border border-[#E5E2DC] bg-white text-[#4F4C47] hover:border-[#111110]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
              {item.label}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="rounded-xl border border-[#8B2635]/30 bg-[#FDF3F4] px-4 py-3 text-xs text-[#8B2635]">
          {error}
        </div>
      )}

      {/* Onglet Annonces */}
      {tab === "listings" && (
        <section className="space-y-4">
          {sortedListings.length === 0 ? (
            <div className="rounded-2xl border border-[#E5E2DC] bg-white p-12 text-center text-sm text-[#66635E]">
              Aucune annonce vendeur enregistrée pour le moment.
            </div>
          ) : (
            sortedListings.map((item) => {
              const cond = CONDITION_MAP[item.condition]?.label ?? item.condition;
              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[#E5E2DC] bg-white p-5 space-y-4"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[#111110]">
                          {item.brands?.name || "Marque"}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                            item.status === "pending_review"
                              ? "bg-[#F5EEDB] text-[#7A5B1F]"
                              : item.status === "changes_requested"
                                ? "bg-[#F9EAE1] text-[#8F4324]"
                                : item.status === "active"
                                  ? "bg-[#E9F1EC] text-[#22543D]"
                                  : "bg-[#EFECE6] text-[#4F4C47]"
                          }`}
                        >
                          {LISTING_STATUS_LABEL[item.status] ?? item.status}
                        </span>
                        <span className="text-[11px] text-[#8E8A82]">
                          {formatDate(item.created_at)}
                        </span>
                      </div>
                      <h2 className="font-serif text-xl text-[#111110]">
                        {item.title}
                      </h2>
                      <p className="text-xs text-[#66635E]">
                        <strong className="text-[#111110]">{formatMad(Number(item.price_mad))}</strong>
                        {" · "}Taille {item.size_label}
                        {" · "}{cond}
                        {" · "}{item.city}
                        {" · "}Vendeur : {item.profiles?.full_name || item.profiles?.username || "—"}
                      </p>
                      <p className="text-xs text-[#4F4C47]">
                        Composition : {formatComposition(item)}
                        {item.measurements ? ` · Mesures : ${item.measurements}` : ""}
                      </p>
                      {(item.moderation_reason || item.moderation_note) &&
                        (item.status === "changes_requested" || item.status === "archived") && (
                          <div className="mt-2 rounded-xl border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-2 text-xs text-[#4F4C47]">
                            <span className="font-medium text-[#111110]">
                              {item.status === "changes_requested" ? "Correction demandée : " : "Motif du refus : "}
                            </span>
                            {item.moderation_reason || "—"}
                            {item.moderation_note ? ` — ${item.moderation_note}` : ""}
                          </div>
                        )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {item.status !== "active" && (
                        <button
                          type="button"
                          onClick={() => void setListingStatus(item.id, "active")}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#111110] px-4 py-2 text-xs font-medium text-[#FAF9F6] hover:bg-[#2A2927]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approuver
                        </button>
                      )}
                      {(item.status === "pending_review" || item.status === "active") && (
                        <button
                          type="button"
                          onClick={() => openModerationModal(item, "changes_requested")}
                          className="rounded-full border border-[#D8B899] bg-[#FDF8F2] px-4 py-2 text-xs font-medium text-[#7A4B1E] hover:border-[#7A4B1E]"
                        >
                          À corriger
                        </button>
                      )}
                      {item.status === "active" && (
                        <button
                          type="button"
                          onClick={() => openModerationModal(item, "archived")}
                          className="rounded-full border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium text-[#4F4C47] hover:border-[#111110]"
                        >
                          Retirer
                        </button>
                      )}
                      {(item.status === "pending_review" || item.status === "changes_requested") && (
                        <button
                          type="button"
                          onClick={() => openModerationModal(item, "archived")}
                          className="rounded-full border border-[#E5D2D5] bg-white px-4 py-2 text-xs font-medium text-[#8B2635] hover:border-[#8B2635]"
                        >
                          Refuser
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void deleteListing(item.id)}
                        aria-label="Supprimer l'annonce"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E2DC] text-[#66635E] hover:border-[#8B2635] hover:text-[#8B2635]"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                      </button>
                    </div>
                  </div>

                  {/* 3 photos preuves côte à côte */}
                  <div className="grid grid-cols-3 gap-2.5 sm:max-w-lg">
                    {[
                      { label: "Face", url: item.photo_front_url },
                      { label: "Marque", url: item.photo_brand_tag_url },
                      { label: "Composition", url: item.photo_composition_tag_url },
                    ].map((ph) => (
                      <a
                        key={ph.label}
                        href={ph.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group relative aspect-[3/4] overflow-hidden rounded-lg border border-[#E5E2DC] bg-[#F2F0EB]"
                      >
                        <img
                          src={ph.url}
                          alt={`${item.title} — ${ph.label}`}
                          className="h-full w-full object-cover transition-transform group-hover:scale-105"
                        />
                        <span className="absolute bottom-1.5 left-1.5 rounded-full bg-[#FAF9F6]/92 px-2 py-0.5 text-[10px] font-medium text-[#111110]">
                          {ph.label}
                        </span>
                      </a>
                    ))}
                  </div>

                  <p className="text-xs leading-relaxed text-[#66635E]">
                    {item.description}
                  </p>
                </article>
              );
            })
          )}
        </section>
      )}

      {/* Onglet Sourcing */}
      {tab === "sourcing" && (
        <section className="divide-y divide-[#E5E2DC] rounded-2xl border border-[#E5E2DC] bg-white">
          {sourcing.length === 0 ? (
            <div className="p-12 text-center text-sm text-[#66635E]">
              Aucune demande de sourcing pour le moment.
            </div>
          ) : (
            sourcing.map((req) => (
              <div
                key={req.id}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-xs font-medium text-[#111110]">
                    {req.full_name} · {req.city}{" "}
                    <span className="font-normal text-[#8E8A82]">
                      ({formatDate(req.created_at)})
                    </span>
                  </p>
                  <p className="text-sm text-[#4F4C47]">{req.piece_description}</p>
                  <p className="text-xs text-[#66635E]">
                    Taille / mesures : {req.size_label} · Budget :{" "}
                    {formatMad(Number(req.budget_mad))}
                  </p>
                </div>
                <select
                  aria-label="Statut sourcing"
                  value={req.status}
                  onChange={(e) =>
                    void setSourcingStatus(
                      req.id,
                      e.target.value as AdminSourcingRequest["status"]
                    )
                  }
                  className="w-full shrink-0 rounded-lg border border-[#C9C4BA] bg-white px-3 py-1.5 text-xs text-[#111110] outline-none transition-colors focus:border-[#111110] sm:w-[155px]"
                >
                  <option value="new">Nouvelle</option>
                  <option value="in_progress">En recherche</option>
                  <option value="sourced">Trouvée</option>
                  <option value="closed">Clôturée</option>
                </select>
              </div>
            ))
          )}
        </section>
      )}

      {/* Onglet Signalements */}
      {tab === "reports" && (
        <section className="divide-y divide-[#E5E2DC] rounded-2xl border border-[#E5E2DC] bg-white">
          {reports.length === 0 ? (
            <div className="p-12 text-center text-sm text-[#66635E]">
              Aucun signalement enregistré.
            </div>
          ) : (
            reports.map((rep) => (
              <div
                key={rep.id}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-[#111110]">
                      {rep.reason}
                    </span>
                    <span className="text-[11px] text-[#8E8A82]">
                      {formatDate(rep.created_at)}
                    </span>
                  </div>
                  {rep.details && (
                    <p className="text-xs text-[#4F4C47]">{rep.details}</p>
                  )}
                  <Link
                    href={
                      isUuid(rep.listing_ref)
                        ? `/annonce?id=${encodeURIComponent(rep.listing_ref)}`
                        : `/annonces/${rep.listing_ref}`
                    }
                    className="inline-block text-xs underline underline-offset-4 text-[#66635E] hover:text-[#111110]"
                  >
                    Ouvrir l’annonce concernée
                  </Link>
                </div>
                <select
                  aria-label="Statut signalement"
                  value={rep.status}
                  onChange={(e) =>
                    void setReportStatus(
                      rep.id,
                      e.target.value as AdminReport["status"]
                    )
                  }
                  className="w-full shrink-0 rounded-lg border border-[#C9C4BA] bg-white px-3 py-1.5 text-xs text-[#111110] outline-none transition-colors focus:border-[#111110] sm:w-[155px]"
                >
                  <option value="open">Ouvert</option>
                  <option value="reviewed">Examiné</option>
                  <option value="resolved">Résolu</option>
                  <option value="dismissed">Ignoré</option>
                </select>
              </div>
            ))
          )}
        </section>
      )}

      {/* Onglet Liste d'attente villes */}
      {tab === "waitlist" && (
        <section className="divide-y divide-[#E5E2DC] rounded-2xl border border-[#E5E2DC] bg-white">
          {waitlist.length === 0 ? (
            <div className="p-12 text-center text-sm text-[#66635E]">
              Aucune inscription sur liste d’attente.
            </div>
          ) : (
            waitlist.map((row) => (
              <div
                key={row.id}
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-xs"
              >
                <span className="font-medium text-[#111110]">{row.city}</span>
                <span className="tabular-nums text-[#4F4C47]">
                  {row.whatsapp_number}
                </span>
                <span className="text-[#8E8A82]">
                  {formatDate(row.created_at)}
                </span>
              </div>
            ))
          )}
        </section>
      )}
      {/* Modale motif de correction ou de refus */}
      {modModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111110]/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={
            modModal.action === "changes_requested"
              ? "Demander une correction"
              : "Refuser l’annonce"
          }
          onClick={() => !modSaving && setModModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-[#E5E2DC] bg-white p-6 md:p-7"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl text-[#111110]">
                  {modModal.action === "changes_requested"
                    ? "Demander une correction"
                    : "Refuser l’annonce"}
                </h2>
                <p className="mt-1 text-xs text-[#66635E]">
                  {modModal.item.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => !modSaving && setModModal(null)}
                aria-label="Fermer"
                className="text-[#66635E] hover:text-[#111110]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <p className="field-label">Motif affiché au vendeur</p>
                <div className="flex flex-wrap gap-1.5">
                  {(modModal.action === "changes_requested"
                    ? CORRECTION_PRESETS
                    : REJECTION_PRESETS
                  ).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setModReason(preset)}
                      className={`rounded-full border px-3 py-1.5 text-[11px] transition-colors ${
                        modReason === preset
                          ? "border-[#111110] bg-[#111110] text-[#FAF9F6]"
                          : "border-[#E5E2DC] bg-[#FAF9F6] text-[#4F4C47] hover:border-[#111110]"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="mod-note" className="field-label">
                  Précision optionnelle
                </label>
                <textarea
                  id="mod-note"
                  rows={3}
                  value={modNote}
                  onChange={(e) => setModNote(e.target.value)}
                  placeholder={
                    modModal.action === "changes_requested"
                      ? "Ex. Reprenez la photo de l’étiquette de composition à la lumière du jour."
                      : "Message factuel et neutre visible par le vendeur."
                  }
                  className="field-input resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={modSaving}
                  onClick={() => setModModal(null)}
                  className="btn-secondary px-4 py-2 text-xs"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  disabled={modSaving || !modReason.trim()}
                  onClick={() => void confirmModeration()}
                  className="btn-primary px-5 py-2 text-xs"
                >
                  {modSaving
                    ? "Enregistrement…"
                    : modModal.action === "changes_requested"
                      ? "Envoyer la demande"
                      : "Confirmer le refus"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
