"use client";

import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ListingRecord } from "@/lib/types";
import { ListingCard } from "@/components/ListingCard";

export function LookRail({ listings }: { listings: ListingRecord[] }) {
  const railRef = useRef<HTMLDivElement>(null);

  function scrollBy(direction: -1 | 1) {
    if (!railRef.current) return;
    railRef.current.scrollBy({
      left: direction * 340,
      behavior: "smooth",
    });
  }

  return (
    <div>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#66635E]">Nouveautés</p>
          <h2 className="mt-1 font-serif text-3xl text-[#111110] md:text-4xl">
            En ce moment
          </h2>
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Précédent"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E2DC] text-[#111110] transition-colors hover:border-[#111110]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Suivant"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E2DC] text-[#111110] transition-colors hover:border-[#111110]"
          >
            <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </div>
      </div>

      <div
        ref={railRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2"
      >
        {listings.map((item) => (
          <div
            key={item.id}
            className="w-[72vw] shrink-0 snap-start sm:w-[270px] md:w-[290px]"
          >
            <ListingCard listing={item} />
          </div>
        ))}
      </div>
    </div>
  );
}
