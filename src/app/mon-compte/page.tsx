"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, Heart, Plus, Trash2 } from "lucide-react";
import { ALL_CITIES_MOROCCO, formatMad } from "@/lib/taxonomy";
import { DEMO_LISTINGS } from "@/data/demo-listings";
import { useFavorites } from "@/lib/favorites";
import { assetPath } from "@/lib/paths";

type ListingState = "active" | "reserved" | "sold";

interface MyItem {
  id: string;
  brand: string;
  title: string;
  price: number;
  image: string;
  state: ListingState;
}

const INITIAL_ITEMS: MyItem[] = DEMO_LISTINGS.slice(0, 3).map((l) => ({
  id: l.id,
  brand: l.brand_name,
  title: l.title,
  price: l.price_mad,
  image: l.photo_front_url,
  state: "active",
}));

export default function MonComptePage() {
  const { count: favCount } = useFavorites();
  const [name, setName] = useState("Karim B.");
  const [age, setAge] = useState("34");
  const [city, setCity] = useState("Casablanca");
  const [whatsapp, setWhatsapp] = useState("+212 6 00 00 00 01");
  const [mode, setMode] = useState("Main propre ou envoi");
  const [saved, setSaved] = useState(false);

  const [items, setItems] = useState<MyItem[]>(INITIAL_ITEMS);

  function saveProfile(e: FormEvent) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  function updateState(id: string, state: ListingState) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, state } : item))
    );
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:px-8 md:py-14 space-y-12">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E2DC] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-serif text-4xl text-[#111110] md:text-5xl">
            Mon compte
          </h1>
          <p className="mt-1 text-sm text-[#66635E]">
            Gérez votre profil et vos annonces en un endroit.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link href="/favoris" className="btn-secondary px-4 py-2 text-xs">
            <Heart className="h-3.5 w-3.5" />
            Favoris ({favCount})
          </Link>
          <Link href="/deposer" className="btn-primary px-4 py-2 text-xs">
            <Plus className="h-3.5 w-3.5" />
            Vendre
          </Link>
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
              onChange={(e) => setMode(e.target.value)}
              className="field-input"
            >
              <option value="Remise en main propre">Remise en main propre</option>
              <option value="Envoi possible">Envoi possible</option>
              <option value="Main propre ou envoi">Main propre ou envoi</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2 sm:col-span-2">
            {saved ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-[#111110]">
                <CheckCircle2 className="h-4 w-4" />
                Modifications enregistrées localement.
              </span>
            ) : (
              <span />
            )}
            <button type="submit" className="btn-primary px-6 py-2.5 text-xs">
              Enregistrer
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
          <div className="divide-y divide-[#E5E2DC] overflow-hidden rounded-2xl border border-[#E5E2DC] bg-white">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3.5">
                  <Link
                    href={`/annonces/${item.id}`}
                    className="h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-[#F2F0EB]"
                  >
                    <img
                      src={assetPath(item.image)}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div>
                    <p className="text-xs font-medium text-[#111110]">
                      {item.brand}
                    </p>
                    <p className="text-sm text-[#66635E]">{item.title}</p>
                    <p className="text-xs font-semibold tabular-nums text-[#111110]">
                      {formatMad(item.price)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label={`Statut de ${item.title}`}
                    value={item.state}
                    onChange={(e) =>
                      updateState(item.id, e.target.value as ListingState)
                    }
                    className="field-input w-auto py-1.5 text-xs"
                  >
                    <option value="active">Disponible</option>
                    <option value="reserved">Réservée</option>
                    <option value="sold">Vendue</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Supprimer ${item.title}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E2DC] text-[#66635E] hover:border-[#8B2635] hover:text-[#8B2635]"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
