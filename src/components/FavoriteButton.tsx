"use client";

import { Heart } from "lucide-react";
import { useFavorites } from "@/lib/favorites";

export function FavoriteButton({ listingId }: { listingId: string }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const liked = isFavorite(listingId);

  return (
    <button
      type="button"
      onClick={() => toggleFavorite(listingId)}
      className={`inline-flex items-center justify-center gap-2 rounded-full border px-5 py-3.5 text-xs font-medium transition-colors ${
        liked
          ? "border-[#111110] bg-[#111110] text-[#FAF9F6]"
          : "border-[#C9C4BA] bg-white text-[#111110] hover:border-[#111110]"
      }`}
    >
      <Heart
        className={`h-4 w-4 ${liked ? "fill-current" : ""}`}
        strokeWidth={1.6}
      />
      {liked ? "Dans vos favoris" : "Ajouter aux favoris"}
    </button>
  );
}
