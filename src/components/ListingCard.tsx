"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { formatMad } from "@/lib/taxonomy";
import { assetPath } from "@/lib/paths";
import type { ListingRecord } from "@/lib/types";
import { EDITORIAL_EASE } from "@/components/MotionPrimitives";

export function ListingCard({ listing }: { listing: ListingRecord }) {
  const [liked, setLiked] = useState(false);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
      className="group relative flex flex-col"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#F2F0EB]">
        <Link href={`/annonces/${listing.id}`} className="block h-full w-full">
          <img
            src={assetPath(listing.photo_front_url)}
            alt={`${listing.brand_name} — ${listing.title}`}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </Link>

        {/* Pill matière sobre */}
        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#FAF9F6]/92 px-2.5 py-1 text-[10px] font-medium text-[#111110] backdrop-blur-sm">
          {listing.primary_material_name}
          {listing.composition_percentage ? ` ${listing.composition_percentage}%` : ""}
        </span>

        {/* Bouton favori façon Vinted */}
        <button
          type="button"
          onClick={() => setLiked((v) => !v)}
          aria-label={liked ? "Retirer des favoris" : "Ajouter aux favoris"}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#FAF9F6]/92 text-[#111110] backdrop-blur-sm transition-transform hover:scale-105 active:scale-95"
        >
          <Heart
            className={`h-3.5 w-3.5 transition-colors ${
              liked ? "fill-[#111110] text-[#111110]" : "text-[#111110]"
            }`}
            strokeWidth={1.7}
          />
        </button>
      </div>

      <Link href={`/annonces/${listing.id}`} className="mt-3 flex flex-col gap-0.5">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-xs font-medium text-[#111110]">
            {listing.brand_name}
          </p>
          <p className="text-xs font-semibold tabular-nums text-[#111110]">
            {formatMad(listing.price_mad)}
          </p>
        </div>
        <p className="truncate text-[13px] text-[#66635E]">{listing.title}</p>
        <p className="text-[11px] text-[#66635E]/80">
          {listing.size_label} · {listing.city}
        </p>
      </Link>
    </motion.article>
  );
}
