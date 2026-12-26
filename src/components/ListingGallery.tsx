"use client";

import { useState } from "react";
import { assetPath } from "@/lib/paths";

interface GalleryItem {
  label: string;
  url: string;
}

export function ListingGallery({
  brandName,
  title,
  items,
}: {
  brandName: string;
  title: string;
  items: GalleryItem[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = items[activeIndex] ?? items[0];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#F2F0EB]">
        <img
          src={assetPath(active.url)}
          alt={`${brandName} ${title} — ${active.label}`}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="grid grid-cols-3 gap-3">
        {items.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={item.label}
              className={`overflow-hidden rounded-xl border bg-[#F2F0EB] transition-all ${
                isActive
                  ? "border-[#111110] opacity-100"
                  : "border-transparent opacity-65 hover:opacity-100"
              }`}
            >
              <div className="aspect-square w-full">
                <img
                  src={assetPath(item.url)}
                  alt={item.label}
                  className="h-full w-full object-cover"
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
