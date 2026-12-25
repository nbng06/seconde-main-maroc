import Link from "next/link";
import { CONDITION_MAP, formatMad } from "@/lib/taxonomy";
import { assetPath } from "@/lib/paths";
import type { ListingRecord } from "@/lib/types";

export function ListingCard({ listing }: { listing: ListingRecord }) {
  const condition = CONDITION_MAP[listing.condition]?.label ?? listing.condition;

  return (
    <Link
      href={`/annonces/${listing.id}`}
      className="group flex flex-col bg-transparent"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#DFD8CB] bg-[#EFEAE0]">
        <img
          src={assetPath(listing.photo_front_url)}
          alt={`${listing.brand_name} — ${listing.title}`}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 border border-[#DFD8CB]/80 bg-[#FCFAF6]/92 px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-[#1C1917] backdrop-blur-xs">
          {listing.primary_material_name}
          {listing.composition_percentage ? ` ${listing.composition_percentage}%` : ""}
        </span>
      </div>

      <div className="flex flex-1 flex-col pt-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8C6D46]">
            {listing.brand_name}
          </p>
          <p className="text-[11px] uppercase tracking-[0.1em] text-[#655D54]">
            {listing.city}
          </p>
        </div>

        <h3 className="mt-1 font-serif text-xl leading-snug text-[#1C1917] group-hover:underline underline-offset-4 decoration-[#C6BCAA]">
          {listing.title}
        </h3>

        <div className="mt-2 flex items-center justify-between border-t border-[#DFD8CB] pt-2.5 text-xs text-[#655D54]">
          <span>
            {listing.size_label} · {condition}
          </span>
          <span className="font-medium text-[#1C1917]">
            {formatMad(listing.price_mad)}
          </span>
        </div>
      </div>
    </Link>
  );
}
