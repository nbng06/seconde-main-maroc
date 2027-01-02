"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Camera,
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
import { compressListingPhotoToWebP } from "@/lib/image-compression";
import { getSupabaseClient, STORAGE_BUCKET } from "@/lib/supabase/client";
import { assetPath } from "@/lib/paths";
import type { ConditionCode } from "@/lib/types";

type ListingState =
  | "draft"
  | "pending_review"
  | "changes_requested"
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
  changes_requested: {
    label: "À corriger",
    className: "bg-[#F9EAE1] text-[#8F4324]",
  },
  active: { label: "Disponible", className: "bg-[#EFECE6] text-[#111110]" },
  reserved: { label: "Réservée", className: "bg-[#F5EEDB] text-[#7A5B1F]" },
  sold: { label: "Vendue", className: "bg-[#E9E7E2] text-[#66635E]" },
  archived: { label: "Refusée", className: "bg-[#E9E7E2] text-[#66635E]" },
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
  description?: string;
  price: number;
  size: string;
  condition: ConditionCode;
  city: string;
  image: string;
  photoBrandTagUrl?: string;
  photoCompositionTagUrl?: string;
  state: ListingState;
  moderationReason?: string | null;
  moderationNote?: string | null;
  reviewedAt?: string | null;
}

interface SellerNotification {
  id: string;
  title: string;
  body: string;
  is_read: boolean;
  created_at: string;
}

interface MySourcingItem {
  id: string;
  piece_description: string;
  size_label: string;
  budget_mad: number;
  status: string;
  created_at: string;
}

const SOURCING_STATUS_LABEL: Record<string, string> = {
  new: "Nouvelle",
  in_progress: "En recherche",
  sourced: "Trouvée",
  closed: "Clôturée",
};

const PREVIEW_ITEMS: MyItem[] = DEMO_LISTINGS.slice(0, 3).map((l) => ({
  id: l.id,
  brand: l.brand_name,
  title: l.title,
  description: l.description,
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
  const [notifications, setNotifications] = useState<SellerNotification[]>([]);
  const [mySourcing, setMySourcing] = useState<MySourcingItem[]>([]);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<MyItem | null>(null);
  const [editPhotoFiles, setEditPhotoFiles] = useState<{
    front: File | null;
    brand: File | null;
    composition: File | null;
  }>({ front: null, brand: null, composition: null });
  const [editPhotoPreviews, setEditPhotoPreviews] = useState<{
    front: string | null;
    brand: string | null;
    composition: string | null;
  }>({ front: null, brand: null, composition: null });
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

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
      setNotifications([]);
      setMySourcing([]);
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
            description: l.description,
            price: l.price_mad,
            size: l.size_label,
            condition: l.condition,
            city: l.city,
            image: l.photo_front_url,
            photoBrandTagUrl: l.photo_brand_tag_url,
            photoCompositionTagUrl: l.photo_composition_tag_url,
            state: l.status ?? "pending_review",
            moderationReason: l.moderation_reason ?? null,
            moderationNote: l.moderation_note ?? null,
            reviewedAt: l.reviewed_at ?? null,
          }))
        );
      } else {
        setItems(PREVIEW_ITEMS);
      }
    });

    const supabase = getSupabaseClient();
    if (supabase) {
      supabase
        .from("notifications")
        .select("id, title, body, is_read, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(8)
        .then(({ data }) => {
          if (mounted && data) {
            setNotifications(data as SellerNotification[]);
          }
        });

      supabase
        .from("sourcing_requests")
        .select("id, piece_description, size_label, budget_mad, status, created_at")
        .eq("requester_id", user.id)
        .order("created_at", { ascending: false })
        .limit(10)
        .then(({ data }) => {
          if (mounted && data) {
            setMySourcing(data as MySourcingItem[]);
          }
        });
    }

    return () => {
      mounted = false;
    };
  }, [user]);

  async function markAllNotificationsRead() {
    if (!user) return;
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    const supabase = getSupabaseClient();
    if (!supabase) return;
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", user.id)
      .eq("is_read", false);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("sahla:notifications-updated"));
    }
  }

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
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !savingEdit) setEditingItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [editingItem, savingEdit]);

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

  function clearEditPreviews() {
    setEditPhotoPreviews((prev) => {
      Object.values(prev).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
      return { front: null, brand: null, composition: null };
    });
  }

  function openEditModal(item: MyItem) {
    clearEditPreviews();
    setEditPhotoFiles({ front: null, brand: null, composition: null });
    setEditError(null);
    setEditingItem(item);
    setOpenMenuId(null);
  }

  async function saveEditedItem(e: FormEvent) {
    e.preventDefault();
    if (!editingItem) return;
    setSavingEdit(true);
    setEditError(null);
    const updated = editingItem;
    const isResubmit = updated.state === "changes_requested";

    try {
      const photoPatch: {
        photo_front_url?: string;
        photo_brand_tag_url?: string;
        photo_composition_tag_url?: string;
      } = {};

      if (isUuid(updated.id) && user) {
        const supabase = getSupabaseClient();
        const slots = [
          { key: "front", col: "photo_front_url" },
          { key: "brand", col: "photo_brand_tag_url" },
          { key: "composition", col: "photo_composition_tag_url" },
        ] as const;

        if (supabase) {
          for (const slot of slots) {
            const rawFile = editPhotoFiles[slot.key];
            if (!rawFile) continue;
            const { file } = await compressListingPhotoToWebP(rawFile);
            const path = `${user.id}/${updated.id}-${slot.key}-${Date.now()}.webp`;
            const { error: upErr } = await supabase.storage
              .from(STORAGE_BUCKET)
              .upload(path, file, { contentType: "image/webp", upsert: false });
            if (upErr) throw upErr;
            const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
            photoPatch[slot.col] = data.publicUrl;
          }
        }

        await updateMyListing(updated.id, {
          title: updated.title,
          description: updated.description,
          price_mad: updated.price,
          size_label: updated.size,
          condition: updated.condition,
          city: updated.city,
          ...photoPatch,
          ...(isResubmit
            ? { status: "pending_review" }
            : isModifiableStatus(updated.state)
              ? { status: updated.state }
              : {}),
        });
      }

      setItems((prev) =>
        prev.map((item) =>
          item.id === updated.id
            ? {
                ...updated,
                image: photoPatch.photo_front_url ?? updated.image,
                photoBrandTagUrl:
                  photoPatch.photo_brand_tag_url ?? updated.photoBrandTagUrl,
                photoCompositionTagUrl:
                  photoPatch.photo_composition_tag_url ??
                  updated.photoCompositionTagUrl,
                state: isResubmit ? "pending_review" : updated.state,
              }
            : item
        )
      );
      setEditingItem(null);
      setEditPhotoFiles({ front: null, brand: null, composition: null });
      clearEditPreviews();
    } catch (err) {
      setEditError(
        err instanceof Error
          ? err.message
          : "Impossible de mettre à jour l’annonce."
      );
    } finally {
      setSavingEdit(false);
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

      {/* Notifications */}
      {user && notifications.length > 0 && (
        <section id="notifications" className="scroll-mt-24 space-y-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="flex items-center gap-2 font-serif text-2xl text-[#111110]">
              <Bell className="h-5 w-5 text-[#66635E]" strokeWidth={1.6} />
              Notifications
              {notifications.filter((n) => !n.is_read).length > 0 && (
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#DC2626] px-1.5 font-sans text-[11px] font-semibold text-white">
                  {notifications.filter((n) => !n.is_read).length}
                </span>
              )}
            </h2>
            {notifications.some((n) => !n.is_read) && (
              <button
                type="button"
                onClick={() => void markAllNotificationsRead()}
                className="text-xs text-[#66635E] underline underline-offset-4 hover:text-[#111110]"
              >
                Tout marquer comme lu
              </button>
            )}
          </div>
          <div className="divide-y divide-[#E5E2DC] rounded-2xl border border-[#E5E2DC] bg-white">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                className={`flex flex-col gap-1 px-5 py-3.5 text-xs ${
                  notif.is_read ? "bg-white" : "bg-[#FAF7F2]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 font-medium text-[#111110]">
                    {!notif.is_read && (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[#DC2626]" />
                    )}
                    {notif.title}
                  </span>
                  <span className="text-[11px] text-[#66635E]">
                    {new Intl.DateTimeFormat("fr-MA", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    }).format(new Date(notif.created_at))}
                  </span>
                </div>
                <p className="leading-relaxed text-[#4F4C47]">{notif.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}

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
                <div key={item.id} className="space-y-3 p-4">
                  <div className="flex items-start gap-3.5">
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
                        <p className="min-w-0 break-words text-xs font-semibold uppercase tracking-[0.06em] text-[#111110]">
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
                              {item.state !== "archived" && (
                                <button
                                  type="button"
                                  onClick={() => openEditModal(item)}
                                  className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs text-[#111110] hover:bg-[#FAF9F6]"
                                >
                                  <Pencil className="h-3.5 w-3.5 text-[#66635E]" />
                                  {item.state === "changes_requested"
                                    ? "Corriger et renvoyer"
                                    : "Modifier l’annonce"}
                                </button>
                              )}

                              <div className="my-1 border-t border-[#E5E2DC]" />
                              {isModifiableStatus(item.state) ? (
                                <>
                                  <p className="px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#66635E]">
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
                                <p className="px-3.5 py-1.5 text-[11px] text-[#66635E]">
                                  {item.state === "pending_review"
                                    ? "En attente de validation"
                                    : item.state === "changes_requested"
                                      ? "Correction demandée"
                                      : item.state === "draft"
                                        ? "Brouillon non publié"
                                        : "Annonce refusée / archivée"}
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
                      <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs font-semibold tabular-nums text-[#111110]">
                        <span>{formatMad(item.price)}</span>
                        <span className="break-words font-normal text-[#66635E]">
                          {item.size} · {item.city}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Bandeau retour modération (À corriger / Refusée) */}
                  {(item.state === "changes_requested" || item.state === "archived") &&
                    (item.moderationReason || item.moderationNote) && (
                      <div
                        className={`flex flex-col gap-2.5 rounded-xl border p-3.5 text-xs sm:flex-row sm:items-center sm:justify-between ${
                          item.state === "changes_requested"
                            ? "border-[#E8C9AE] bg-[#FDF8F2] text-[#7A4B1E]"
                            : "border-[#E5E2DC] bg-[#FAF9F6] text-[#4F4C47]"
                        }`}
                      >
                        <div className="space-y-0.5 leading-relaxed">
                          <p className="font-medium">
                            {item.state === "changes_requested"
                              ? `À corriger : ${item.moderationReason || "Ajustements demandés"}`
                              : `Non publiée : ${item.moderationReason || "Les éléments fournis ne permettent pas de confirmer la conformité de cette pièce."}`}
                          </p>
                          {item.moderationNote && <p>{item.moderationNote}</p>}
                        </div>
                        {item.state === "changes_requested" && (
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#111110] px-4 py-1.5 text-[11px] font-medium text-[#FAF9F6] hover:bg-[#2A2927]"
                          >
                            Corriger et renvoyer
                          </button>
                        )}
                      </div>
                    )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Mes demandes de sourcing */}
      {user && mySourcing.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h2 className="font-serif text-2xl text-[#111110]">
              Mes demandes de sourcing
            </h2>
            <Link
              href="/sourcing"
              className="text-xs text-[#66635E] underline underline-offset-4 hover:text-[#111110]"
            >
              Nouvelle demande
            </Link>
          </div>
          <div className="divide-y divide-[#E5E2DC] rounded-2xl border border-[#E5E2DC] bg-white">
            {mySourcing.map((req) => (
              <div
                key={req.id}
                className="flex flex-col gap-1.5 px-5 py-4 text-xs sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-sm text-[#111110]">{req.piece_description}</p>
                  <p className="text-[#66635E]">
                    {req.size_label} · Budget : {formatMad(Number(req.budget_mad))} ·{" "}
                    {new Intl.DateTimeFormat("fr-MA", {
                      day: "numeric",
                      month: "short",
                    }).format(new Date(req.created_at))}
                  </p>
                </div>
                <span className="w-fit shrink-0 rounded-full bg-[#EFECE6] px-2.5 py-0.5 text-[10px] font-medium text-[#111110]">
                  {SOURCING_STATUS_LABEL[req.status] ?? req.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Modale de modification d'annonce */}
      {editingItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111110]/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Modifier l’annonce"
          onClick={() => !savingEdit && setEditingItem(null)}
        >
          <div
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-2xl border border-[#E5E2DC] bg-white p-6 md:p-7"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-[#111110]">
                {editingItem.state === "changes_requested"
                  ? "Corriger et renvoyer"
                  : "Modifier l’annonce"}
              </h2>
              <button
                type="button"
                disabled={savingEdit}
                onClick={() => setEditingItem(null)}
                aria-label="Fermer"
                className="text-[#66635E] hover:text-[#111110]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {editingItem.state === "changes_requested" &&
              (editingItem.moderationReason || editingItem.moderationNote) && (
                <div className="mt-4 rounded-xl border border-[#E8C9AE] bg-[#FDF8F2] p-3 text-xs leading-relaxed text-[#7A4B1E]">
                  <p className="font-medium">
                    Correction demandée : {editingItem.moderationReason || "—"}
                  </p>
                  {editingItem.moderationNote && (
                    <p className="mt-0.5 text-[#7A4B1E]/90">
                      {editingItem.moderationNote}
                    </p>
                  )}
                </div>
              )}

            <form
              onSubmit={saveEditedItem}
              className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2"
            >
              <div>
                <label htmlFor="edit-brand" className="field-label">
                  Marque <span className="text-[#8B2635]">*</span>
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
                  Prix (MAD) <span className="text-[#8B2635]">*</span>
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
                  Titre <span className="text-[#8B2635]">*</span>
                </label>
                <input
                  id="edit-title"
                  type="text"
                  required
                  minLength={5}
                  value={editingItem.title}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, title: e.target.value })
                  }
                  className="field-input"
                />
              </div>

              {editingItem.state === "changes_requested" && (
                <div className="sm:col-span-2">
                  <label htmlFor="edit-description" className="field-label">
                    Description <span className="text-[#8B2635]">*</span>
                  </label>
                  <textarea
                    id="edit-description"
                    rows={3}
                    required
                    minLength={15}
                    value={editingItem.description || ""}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        description: e.target.value,
                      })
                    }
                    className="field-input resize-none"
                  />
                </div>
              )}

              <div>
                <label htmlFor="edit-size" className="field-label">
                  Taille <span className="text-[#8B2635]">*</span>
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
                  État <span className="text-[#8B2635]">*</span>
                </label>
                <select
                  id="edit-condition"
                  required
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
                  Ville <span className="text-[#8B2635]">*</span>
                </label>
                <select
                  id="edit-city"
                  required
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

              {editingItem.state === "changes_requested" && isUuid(editingItem.id) && (
                <div className="sm:col-span-2">
                  <p className="field-label">Remplacer une photo (optionnel)</p>
                  <div className="grid grid-cols-3 gap-2.5">
                    {(
                      [
                        {
                          key: "front",
                          label: "Face",
                          current: editingItem.image,
                        },
                        {
                          key: "brand",
                          label: "Marque",
                          current: editingItem.photoBrandTagUrl,
                        },
                        {
                          key: "composition",
                          label: "Composition",
                          current: editingItem.photoCompositionTagUrl,
                        },
                      ] as const
                    ).map((slot) => {
                      const previewUrl =
                        editPhotoPreviews[slot.key] ||
                        (slot.current ? assetPath(slot.current) : null);
                      const isReplaced = Boolean(editPhotoPreviews[slot.key]);
                      return (
                        <label
                          key={slot.key}
                          className={`group relative flex aspect-[3/4] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border transition-colors ${
                            isReplaced
                              ? "border-[#111110] bg-[#F2F0EB]"
                              : "border-dashed border-[#C9C4BA] bg-[#FAF9F6] hover:border-[#111110]"
                          }`}
                        >
                          {previewUrl ? (
                            <img
                              src={previewUrl}
                              alt={`Aperçu ${slot.label}`}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Camera className="h-4 w-4 text-[#66635E]" strokeWidth={1.6} />
                          )}
                          <span
                            className={`absolute inset-x-1.5 bottom-1.5 flex items-center justify-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium backdrop-blur-xs ${
                              isReplaced
                                ? "bg-[#111110] text-[#FAF9F6]"
                                : "bg-[#FAF9F6]/92 text-[#111110]"
                            }`}
                          >
                            <Camera className="h-2.5 w-2.5 shrink-0" />
                            <span className="truncate">
                              {isReplaced ? "Nouvelle" : slot.label}
                            </span>
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(e) => {
                              const file = e.target.files?.[0] ?? null;
                              setEditPhotoFiles((prev) => ({
                                ...prev,
                                [slot.key]: file,
                              }));
                              setEditPhotoPreviews((prev) => {
                                if (prev[slot.key]) {
                                  URL.revokeObjectURL(prev[slot.key]!);
                                }
                                return {
                                  ...prev,
                                  [slot.key]: file ? URL.createObjectURL(file) : null,
                                };
                              });
                            }}
                          />
                        </label>
                      );
                    })}
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#66635E]">
                    Cliquez sur une photo pour la remplacer. L’aperçu se met à jour immédiatement.
                  </p>
                </div>
              )}

              {editError && (
                <p className="text-xs text-[#8B2635] sm:col-span-2">{editError}</p>
              )}

              <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
                <button
                  type="button"
                  disabled={savingEdit}
                  onClick={() => setEditingItem(null)}
                  className="btn-secondary px-4 py-2 text-xs"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="btn-primary px-5 py-2 text-xs"
                >
                  {savingEdit
                    ? "Envoi…"
                    : editingItem.state === "changes_requested"
                      ? "Renvoyer en vérification"
                      : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
