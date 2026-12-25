"use client";

import { useState } from "react";
import { assetPath } from "@/lib/paths";

interface GalleryItem {
  label: string;
  caption: string;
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
    <div className="space-y-4">
      <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#DFD8CB] bg-[#EFEAE0]">
        <img
          src={assetPath(active.url)}
          alt={`${brandName} ${title} — ${active.label}`}
          className="h-full w-full object-cover"
        />
        <span className="absolute bottom-3 left-3 border border-[#DFD8CB]/80 bg-[#FCFAF6]/92 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[#1C1917] backdrop-blur-xs">
          Preuve {activeIndex + 1}/3 · {active.label}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {items.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`group flex flex-col text-left transition-opacity ${
                isActive ? "opacity-100" : "opacity-65 hover:opacity-100"
              }`}
            >
              <div
                className={`aspect-square w-full overflow-hidden border bg-[#EFEAE0] ${
                  isActive ? "border-[#1C1917]" : "border-[#DFD8CB]"
                }`}
              >
                <img
                  src={assetPath(item.url)}
                  alt={item.label}
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="mt-1.5 text-[10px] uppercase tracking-[0.12em] text-[#655D54]">
                {idx + 1}. {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
