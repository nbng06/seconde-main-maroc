"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  Heart,
  LogOut,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { ALL_CITIES_MOROCCO, COLORS, CONDITIONS, formatMad } from "@/lib/taxonomy";
import { useCatalogRefs } from "@/lib/catalog-refs";
import { SearchableSelect } from "@/components/SearchableSelect";
import { DEMO_LISTINGS } from "@/data/demo-listings";
import { isUuid, useFavorites } from "@/lib/favorites";
import { useAuth } from "@/lib/use-auth";
import {
  deleteMyListing,
  fetchMyListings,
  updateMyListing,
} from "@/lib/listings-service";
import { getSupabaseClient } from "@/lib/supabase/client";
import { assetPath } from "@/lib/paths";
import type { ConditionCode } from "@/lib/types";

type ListingState =
  | "draft"
  | "pending_review"
  | "active"
  | "reserved"
  | "sold"
  | "archived";

const STATE_META: Record<ListingState, { label: string; className: string }> = {
  draft: { label: "Brouillon", className: "bg-[#F2F0EB] text-[#66635E]" },
  pending_review: {
    label: "En vérification",
    className: "bg-[#F5EEDB] text-[#7A5B1F]",
  },
  active: { label: "Disponible", className: "bg-[#EFECE6] text-[#111110]" },
  reserved: { label: "Réservée", className: "bg-[#F5EEDB] text-[#7A5B1F]" },
  sold: { label: "Vendue", className: "bg-[#E9E7E2] text-[#66635E]" },
  archived: { label: "Archivée", className: "bg-[#E9E7E2] text-[#66635E]" },
};

function isPubliclyViewable(state: ListingState): boolean {
  return state === "active" || state === "reserved";
}

function isModifiableStatus(state: ListingState): boolean {
  return state === "active" || state === "reserved" || state === "sold";
}

const TRANSACTION_OPTIONS = [
  { value: "hand_delivery", label: "Remise en main propre" },
  { value: "shipping", label: "Envoi possible" },
  { value: "both", label: "Main propre ou envoi" },
] as const;

interface MyItem {
  id: string;
  brand: string;
  title: string;
  price: number;
  size: string;
  condition: ConditionCode;
  city: string;
  image: string;
  state: ListingState;
}

const PREVIEW_ITEMS: MyItem[] = DEMO_LISTINGS.slice(0, 3).map((l) => ({
  id: l.id,
  brand: l.brand_name,
  title: l.title,
  price: l.price_mad,
  size: l.size_label,
  condition: l.condition,
  city: l.city,
  image: l.photo_front_url,
  state: "active",
}));

export default function MonComptePage() {
  const router = useRouter();
  const { count: favCount } = useFavorites();
  const { user, profile, firstName, signOut, refreshProfile } = useAuth();
  const { brands, materials } = useCatalogRefs();

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [city, setCity] = useState("Casablanca");
  const [whatsapp, setWhatsapp] = useState("");
  const [mode, setMode] = useState<"hand_delivery" | "shipping" | "both">("both");
  const [genderPreference, setGenderPreference] = useState<"femme" | "homme" | "">("");
  const [preferredBrands, setPreferredBrands] = useState<string[]>([]);
  const [preferredMaterials, setPreferredMaterials] = useState<string[]>([]);
  const [preferredColors, setPreferredColors] = useState<string[]>([]);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [items, setItems] = useState<MyItem[]>(PREVIEW_ITEMS);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<MyItem | null>(null);

  useEffect(() => {
    if (!profile) return;
    setName(profile.full_name || "");
    setAge(profile.age ? String(profile.age) : "");
    setCity(profile.city || "Casablanca");
    setWhatsapp(profile.phone_number || "");
    setMode(profile.transaction_mode || "both");
    setGenderPreference(profile.gender_preference || "");
    setPreferredBrands(profile.preferred_brands || []);
    setPreferredMaterials(profile.preferred_materials || []);
    setPreferredColors(profile.preferred_colors || []);
  }, [profile]);

  useEffect(() => {
    if (!user) {
      setItems(PREVIEW_ITEMS);
      return;
    }

    let mounted = true;
    fetchMyListings(user.id).then((rows) => {
      if (!mounted) return;
      if (rows.length > 0) {
        setItems(
          rows.map((l) => ({
            id: l.id,
            brand: l.brand_name,
            title: l.title,
            price: l.price_mad,
            size: l.size_label,
            condition: l.condition,
            city: l.city,
            image: l.photo_front_url,
            state: l.status ?? "pending_review",
          }))
        );
      } else {
        setItems(PREVIEW_ITEMS);
      }
    });
    return () => {
      mounted = false;
    };
  }, [user]);

  useEffect(() => {
    if (!openMenuId) return;
    const onClickOutside = () => setOpenMenuId(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenuId(null);
    };
    window.addEventListener("click", onClickOutside);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("click", onClickOutside);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [openMenuId]);

  useEffect(() => {
    if (!editingItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setEditingItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editingItem]);

  async function saveProfile(e: FormEvent) {
    e.preventDefault();
    setSavedMessage(null);
    setProfileError(null);
    setSavingProfile(true);

    try {
      const supabase = getSupabaseClient();
      if (supabase && user) {
        const parsedAge = age.trim() ? Number(age.trim()) : null;
        const { error } = await supabase
          .from("profiles")
          .update({
            full_name: name.trim() || null,
            age:
              parsedAge && parsedAge >= 16 && parsedAge <= 120
                ? parsedAge
                : null,
            city,
            phone_number: whatsapp.trim() || null,
            transaction_mode: mode,
            gender_preference: genderPreference || null,
            preferred_brands: preferredBrands,
            preferred_materials: preferredMaterials,
            preferred_colors: preferredColors,
          })
          .eq("id", user.id);
        if (error) throw error;
        await refreshProfile();
        setSavedMessage("Profil mis à jour.");
      } else {
        setSavedMessage("Modifications enregistrées localement.");
      }
      setTimeout(() => setSavedMessage(null), 3500);
    } catch (err) {
      setProfileError(
        err instanceof Error
          ? err.message
          : "Impossible d’enregistrer les modifications."
      );
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleSignOut() {
    await signOut();
    router.push("/");
  }

  async function updateState(id: string, state: ListingState) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, state } : item))
    );
    setOpenMenuId(null);
    if (isUuid(id)) {
      await updateMyListing(id, { status: state }).catch(() => {});
    }
  }

  async function removeItem(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setOpenMenuId(null);
    if (isUuid(id)) {
      await deleteMyListing(id).catch(() => {});
    }
  }

  async function saveEditedItem(e: FormEvent) {
    e.preventDefault();
    if (!editingItem) return;
    const updated = editingItem;
    setItems((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    setEditingItem(null);
    if (isUuid(updated.id)) {
      await updateMyListing(updated.id, {
        title: updated.title,
        price_mad: updated.price,
        size_label: updated.size,
        condition: updated.condition,
        city: updated.city,
        ...(isModifiableStatus(updated.state) ? { status: updated.state } : {}),
      }).catch(() => {});
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:px-8 md:py-14 space-y-12">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E2DC] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-serif text-4xl text-[#111110] md:text-5xl">
            {user ? `Bonjour ${firstName}` : "Mon compte"}
          </h1>
          <p className="mt-1 text-sm text-[#66635E]">
            {user?.email
              ? `${user.email} · Gérez votre profil et vos annonces.`
              : "Gérez votre profil et vos annonces en un endroit."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {profile?.is_admin && (
            <Link href="/admin" className="btn-secondary px-4 py-2 text-xs">
              Administration
            </Link>
          )}
          <Link href="/favoris" className="btn-secondary px-4 py-2 text-xs">
            <Heart className="h-3.5 w-3.5" />
            Favoris ({favCount})
          </Link>
          <Link href="/deposer" className="btn-primary px-4 py-2 text-xs">
            <Plus className="h-3.5 w-3.5" />
            Vendre
          </Link>
          {user ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium text-[#66635E] transition-colors hover:border-[#8B2635]/50 hover:text-[#8B2635]"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
              Déconnexion
            </button>
          ) : (
            <Link
              href="/connexion"
              className="btn-secondary px-4 py-2 text-xs"
            >
              Connexion
            </Link>
          )}
        </div>
      </div>

      {/* Profil */}
      <section className="rounded-2xl border border-[#E5E2DC] bg-white p-6 md:p-8">
        <h2 className="font-serif text-2xl text-[#111110]">Profil</h2>
        <form
          onSubmit={saveProfile}
          className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <div>
            <label htmlFor="acc-name" className="field-label">
              Nom affiché
            </label>
            <input
              id="acc-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex. Youssef M."
              className="field-input"
            />
          </div>
          <div>
            <label htmlFor="acc-age" className="field-label">
              Âge
            </label>
            <input
              id="acc-age"
              type="number"
              min={16}
              max={99}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="Optionnel"
              className="field-input"
            />
          </div>
          <div>
            <label htmlFor="acc-city" className="field-label">
              Ville
            </label>
            <select
              id="acc-city"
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
            <label htmlFor="acc-phone" className="field-label">
              Numéro WhatsApp
            </label>
            <input
              id="acc-phone"
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="+212 6 00 00 00 00"
              className="field-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="acc-mode" className="field-label">
              Mode de remise
            </label>
            <select
              id="acc-mode"
              value={mode}
              onChange={(e) =>
                setMode(
                  e.target.value as "hand_delivery" | "shipping" | "both"
                )
              }
              className="field-input"
            >
              {TRANSACTION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-2 border-t border-[#E5E2DC] pt-5 sm:col-span-2">
            <p className="font-serif text-xl text-[#111110]">Préférences</p>
            <p className="mt-0.5 text-xs text-[#66635E]">
              Permet d’adapter l’accueil et le tri « Pour vous » dans le catalogue.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <p className="field-label">Rayon favori</p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: "femme", label: "Femme" },
                    { value: "homme", label: "Homme" },
                    { value: "", label: "Tout voir" },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() =>
                        setGenderPreference(opt.value as "femme" | "homme" | "")
                      }
                      className={`rounded-xl border py-2 text-xs font-medium transition-colors ${
                        genderPreference === opt.value
                          ? "border-[#111110] bg-[#111110] text-[#FAF9F6]"
                          : "border-[#E5E2DC] bg-[#FAF9F6] text-[#4F4C47] hover:border-[#111110]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="pref-brands" className="field-label">
                  Marques suivies
                </label>
                <SearchableSelect
                  id="pref-brands"
                  value=""
                  onChange={(slug) => {
                    if (slug && !preferredBrands.includes(slug)) {
                      setPreferredBrands((prev) => [...prev, slug]);
                    }
                  }}
                  options={brands
                    .filter((b) => !preferredBrands.includes(b.slug))
                    .map((b) => ({ value: b.slug, label: b.name }))}
                  placeholder="+ Ajouter une marque"
                  searchPlaceholder="Rechercher une marque…"
                  emptyLabel="Aucun résultat"
                  resetOnSelect
                />
                {preferredBrands.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {preferredBrands.map((slug) => {
                      const label = brands.find((b) => b.slug === slug)?.name ?? slug;
                      return (
                        <button
                          key={slug}
                          type="button"
                          onClick={() =>
                            setPreferredBrands((prev) => prev.filter((s) => s !== slug))
                          }
                          className="inline-flex items-center gap-1 rounded-full border border-[#E5E2DC] bg-[#FAF9F6] px-2.5 py-1 text-[11px] text-[#111110] hover:border-[#111110]"
                        >
                          {label}
                          <X className="h-3 w-3 text-[#66635E]" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="pref-materials" className="field-label">
                  Matières préférées
                </label>
                <SearchableSelect
                  id="pref-materials"
                  value=""
                  onChange={(slug) => {
                    if (slug && !preferredMaterials.includes(slug)) {
                      setPreferredMaterials((prev) => [...prev, slug]);
                    }
                  }}
                  options={materials
                    .filter((m) => !preferredMaterials.includes(m.slug))
                    .map((m) => ({ value: m.slug, label: m.name, group: m.group }))}
                  placeholder="+ Ajouter une matière"
                  searchPlaceholder="Rechercher une matière…"
                  emptyLabel="Aucun résultat"
                  resetOnSelect
                />
                {preferredMaterials.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {preferredMaterials.map((slug) => {
                      const label = materials.find((m) => m.slug === slug)?.name ?? slug;
                      return (
                        <button
                          key={slug}
                          type="button"
                          onClick={() =>
                            setPreferredMaterials((prev) => prev.filter((s) => s !== slug))
                          }
                          className="inline-flex items-center gap-1 rounded-full border border-[#E5E2DC] bg-[#FAF9F6] px-2.5 py-1 text-[11px] text-[#111110] hover:border-[#111110]"
                        >
                          {label}
                          <X className="h-3 w-3 text-[#66635E]" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="sm:col-span-2">
                <p className="field-label">Couleurs préférées</p>
                <div className="flex flex-wrap gap-1.5">
                  {COLORS.map((col) => {
                    const active = preferredColors.includes(col);
                    return (
                      <button
                        key={col}
                        type="button"
                        onClick={() =>
                          setPreferredColors((prev) =>
                            active ? prev.filter((c) => c !== col) : [...prev, col]
                          )
                        }
                        className={`rounded-full border px-3 py-1 text-[11px] transition-colors ${
                          active
                            ? "border-[#111110] bg-[#111110] text-[#FAF9F6]"
                            : "border-[#E5E2DC] bg-[#FAF9F6] text-[#4F4C47] hover:border-[#111110]"
                        }`}
                      >
                        {col}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start justify-between gap-3 pt-2 sm:col-span-2 sm:flex-row sm:items-center">
            {profileError ? (
              <span className="text-xs text-[#8B2635]">{profileError}</span>
            ) : savedMessage ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-[#111110]">
                <CheckCircle2 className="h-4 w-4" />
                {savedMessage}
              </span>
            ) : (
              <span />
            )}
            <button
              type="submit"
              disabled={savingProfile}
              className="btn-primary px-6 py-2.5 text-xs"
            >
              {savingProfile ? "Enregistrement…" : "Enregistrer"}
            </button>
          </div>
        </form>
      </section>

      {/* Mes annonces */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-serif text-2xl text-[#111110]">Mes annonces</h2>
          <p className="text-xs text-[#66635E]">
            {items.length} article{items.length > 1 ? "s" : ""}
          </p>
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E2DC] bg-white p-10 text-center">
            <p className="text-sm text-[#66635E]">
              Vous n’avez aucune annonce pour le moment.
            </p>
            <Link href="/deposer" className="btn-primary mt-5">
              Déposer une annonce
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[#E5E2DC] rounded-2xl border border-[#E5E2DC] bg-white">
            {items.map((item) => {
              const meta = STATE_META[item.state];
              const menuOpen = openMenuId === item.id;

              return (
                <div key={item.id} className="flex items-start gap-3.5 p-4">
                  {isPubliclyViewable(item.state) ? (
                    <Link
                      href={isUuid(item.id) ? `/annonce?id=${encodeURIComponent(item.id)}` : `/annonces/${item.id}`}
                      className="h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-[#F2F0EB]"
                    >
                      <img
                        src={assetPath(item.image)}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </Link>
                  ) : (
                    <div className="h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-[#F2F0EB]">
                      <img
                        src={assetPath(item.image)}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    {/* Ligne 1 : Marque + statut */}
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#111110]">
                        {item.brand}
                      </p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${meta.className}`}
                      >
                        {meta.label}
                      </span>
                    </div>

                    {/* Ligne 2 : Titre + bouton "..." aligné sur cette ligne */}
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <p className="min-w-0 truncate text-sm text-[#66635E]">
                        {item.title}
                      </p>

                      <div className="relative shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(menuOpen ? null : item.id);
                          }}
                          aria-label={`Actions pour ${item.title}`}
                          aria-expanded={menuOpen}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#66635E] transition-colors hover:bg-[#F2F0EB] hover:text-[#111110]"
                        >
                          <MoreHorizontal className="h-4 w-4" strokeWidth={1.7} />
                        </button>

                        {menuOpen && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            role="menu"
                            className="absolute right-0 top-9 z-30 w-52 overflow-hidden rounded-xl border border-[#E5E2DC] bg-white py-1.5 shadow-lg"
                          >
                            {isPubliclyViewable(item.state) && (
                              <Link
                                href={isUuid(item.id) ? `/annonce?id=${encodeURIComponent(item.id)}` : `/annonces/${item.id}`}
                                onClick={() => setOpenMenuId(null)}
                                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs text-[#111110] hover:bg-[#FAF9F6]"
                              >
                                <ExternalLink className="h-3.5 w-3.5 text-[#66635E]" />
                                Voir l’annonce
                              </Link>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setEditingItem(item);
                                setOpenMenuId(null);
                              }}
                              className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs text-[#111110] hover:bg-[#FAF9F6]"
                            >
                              <Pencil className="h-3.5 w-3.5 text-[#66635E]" />
                              Modifier l’annonce
                            </button>

                            <div className="my-1 border-t border-[#E5E2DC]" />
                            {isModifiableStatus(item.state) ? (
                              <>
                                <p className="px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#8E8A82]">
                                  Statut
                                </p>
                                {(["active", "reserved", "sold"] as ListingState[]).map(
                                  (st) => (
                                    <button
                                      key={st}
                                      type="button"
                                      onClick={() => void updateState(item.id, st)}
                                      className={`flex w-full items-center justify-between px-3.5 py-1.5 text-left text-xs hover:bg-[#FAF9F6] ${
                                        item.state === st
                                          ? "font-medium text-[#111110]"
                                          : "text-[#66635E]"
                                      }`}
                                    >
                                      <span>{STATE_META[st].label}</span>
                                      {item.state === st && (
                                        <CheckCircle2 className="h-3.5 w-3.5 text-[#111110]" />
                                      )}
                                    </button>
                                  )
                                )}
                              </>
                            ) : (
                              <p className="px-3.5 py-1.5 text-[11px] text-[#8E8A82]">
                                {item.state === "pending_review"
                                  ? "En attente de validation"
                                  : item.state === "draft"
                                    ? "Brouillon non publié"
                                    : "Annonce archivée"}
                              </p>
                            )}

                            <div className="my-1 border-t border-[#E5E2DC]" />
                            <button
                              type="button"
                              onClick={() => void removeItem(item.id)}
                              className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs text-[#8B2635] hover:bg-[#FDF3F4]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Supprimer
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Ligne 3 : Prix + taille + ville */}
                    <p className="text-xs font-semibold tabular-nums text-[#111110]">
                      {formatMad(item.price)}
                      <span className="ml-2 font-normal text-[#8E8A82]">
                        {item.size} · {item.city}
                      </span>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Modale de modification d'annonce */}
      {editingItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111110]/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Modifier l’annonce"
          onClick={() => setEditingItem(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-[#E5E2DC] bg-white p-6 md:p-7"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-[#111110]">
                Modifier l’annonce
              </h2>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                aria-label="Fermer"
                className="text-[#66635E] hover:text-[#111110]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={saveEditedItem}
              className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2"
            >
              <div>
                <label htmlFor="edit-brand" className="field-label">
                  Marque
                </label>
                <input
                  id="edit-brand"
                  type="text"
                  required
                  value={editingItem.brand}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, brand: e.target.value })
                  }
                  className="field-input"
                />
              </div>

              <div>
                <label htmlFor="edit-price" className="field-label">
                  Prix (MAD)
                </label>
                <input
                  id="edit-price"
                  type="number"
                  min={1}
                  required
                  value={editingItem.price}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      price: Number(e.target.value) || 0,
                    })
                  }
                  className="field-input"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="edit-title" className="field-label">
                  Titre
                </label>
                <input
                  id="edit-title"
                  type="text"
                  required
                  value={editingItem.title}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, title: e.target.value })
                  }
                  className="field-input"
                />
              </div>

              <div>
                <label htmlFor="edit-size" className="field-label">
                  Taille
                </label>
                <input
                  id="edit-size"
                  type="text"
                  required
                  value={editingItem.size}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, size: e.target.value })
                  }
                  className="field-input"
                />
              </div>

              <div>
                <label htmlFor="edit-condition" className="field-label">
                  État
                </label>
                <select
                  id="edit-condition"
                  value={editingItem.condition}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      condition: e.target.value as ConditionCode,
                    })
                  }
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
                <label htmlFor="edit-city" className="field-label">
                  Ville
                </label>
                <select
                  id="edit-city"
                  value={editingItem.city}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, city: e.target.value })
                  }
                  className="field-input"
                >
                  {ALL_CITIES_MOROCCO.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {isModifiableStatus(editingItem.state) && (
                <div>
                  <label htmlFor="edit-state" className="field-label">
                    Statut
                  </label>
                  <select
                    id="edit-state"
                    value={editingItem.state}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        state: e.target.value as ListingState,
                      })
                    }
                    className="field-input"
                  >
                    <option value="active">Disponible</option>
                    <option value="reserved">Réservée</option>
                    <option value="sold">Vendue</option>
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="btn-secondary px-4 py-2 text-xs"
                >
                  Annuler
                </button>
                <button type="submit" className="btn-primary px-5 py-2 text-xs">
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
