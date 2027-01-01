"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { DEMO_LISTINGS } from "@/data/demo-listings";
import { isUuid, useFavorites } from "@/lib/favorites";
import { useAuth } from "@/lib/use-auth";
import { fetchListingsByIds } from "@/lib/listings-service";
import { ListingCard } from "@/components/ListingCard";
import type { ListingRecord } from "@/lib/types";

export default function FavorisPage() {
  const { user, loading: authLoading } = useAuth();
  const { favoriteIds } = useFavorites();
  const [liveListings, setLiveListings] = useState<ListingRecord[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);

  useEffect(() => {
    if (!user) {
      setLiveListings((prev) => (prev.length === 0 ? prev : []));
      return;
    }
    const uuidIds = favoriteIds.filter(isUuid);
    if (uuidIds.length === 0) {
      setLiveListings((prev) => (prev.length === 0 ? prev : []));
      return;
    }

    let mounted = true;
    setLoadingItems(true);
    fetchListingsByIds(uuidIds)
      .then((rows) => {
        if (mounted) setLiveListings(rows);
      })
      .finally(() => {
        if (mounted) setLoadingItems(false);
      });
    return () => {
      mounted = false;
    };
  }, [user, favoriteIds]);

  const demoSaved = user
    ? DEMO_LISTINGS.filter((item) => favoriteIds.includes(item.id))
    : [];
  const savedListings = [...liveListings, ...demoSaved];

  if (authLoading) {
    return (
      <div className="mx-auto max-w-7xl px-5 py-16 text-sm text-[#66635E] md:px-8">
        Chargement…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-5 py-16 md:py-24">
        <div className="rounded-2xl border border-[#E5E2DC] bg-white p-10 text-center md:p-14">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#E5E2DC] bg-[#FAF9F6] text-[#111110]">
            <Heart className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <h1 className="mt-5 font-serif text-3xl text-[#111110] md:text-4xl">
            Vos favoris
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#66635E]">
            Connectez-vous ou créez un compte gratuit pour sauvegarder vos
            pièces préférées et les retrouver sur tous vos appareils.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/connexion?mode=login&next=/favoris"
              className="btn-primary justify-center px-6"
            >
              Se connecter
            </Link>
            <Link
              href="/connexion?mode=signup&next=/favoris"
              className="btn-secondary justify-center px-6"
            >
              Créer un compte
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-14">
      <div className="border-b border-[#E5E2DC] pb-6">
        <h1 className="font-serif text-4xl text-[#111110] md:text-5xl">
          Vos favoris
        </h1>
        <p className="mt-1 text-sm text-[#66635E]">
          {loadingItems
            ? "Chargement de vos pièces…"
            : `${savedListings.length} pièce${savedListings.length > 1 ? "s" : ""} sauvegardée${savedListings.length > 1 ? "s" : ""} sur votre compte`}
        </p>
      </div>

      {!loadingItems && savedListings.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#E5E2DC] bg-white p-14 text-center">
          <Heart className="mx-auto h-7 w-7 text-[#C9C4BA]" strokeWidth={1.5} />
          <p className="mt-4 font-serif text-2xl text-[#111110]">
            Aucun favori pour le moment
          </p>
          <p className="mt-1 text-sm text-[#66635E]">
            Touchez le cœur sur une annonce pour la retrouver ici.
          </p>
          <Link href="/catalogue" className="btn-primary mt-6">
            Parcourir le catalogue
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
          {savedListings.map((item) => (
            <ListingCard key={item.id} listing={item} />
          ))}
        </div>
      )}
    </div>
  );
}
