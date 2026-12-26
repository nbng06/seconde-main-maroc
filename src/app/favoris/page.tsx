"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { DEMO_LISTINGS } from "@/data/demo-listings";
import { useFavorites } from "@/lib/favorites";
import { ListingCard } from "@/components/ListingCard";

export default function FavorisPage() {
  const { favoriteIds } = useFavorites();
  const savedListings = DEMO_LISTINGS.filter((item) =>
    favoriteIds.includes(item.id)
  );

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-14">
      <div className="border-b border-[#E5E2DC] pb-6">
        <h1 className="font-serif text-4xl text-[#111110] md:text-5xl">
          Vos favoris
        </h1>
        <p className="mt-1 text-sm text-[#66635E]">
          {savedListings.length} pièce{savedListings.length > 1 ? "s" : ""}{" "}
          sauvegardée{savedListings.length > 1 ? "s" : ""} sur cet appareil
        </p>
      </div>

      {savedListings.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#E5E2DC] bg-white p-14 text-center">
          <Heart className="mx-auto h-7 w-7 text-[#C9C4BA]" strokeWidth={1.5} />
          <p className="mt-4 font-serif text-2xl text-[#111110]">
            Aucun favori pour le moment
          </p>
          <p className="mt-1 text-sm text-[#66635E]">
            Touchez le cœur sur une annonce pour la retrouver facilement ici.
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
