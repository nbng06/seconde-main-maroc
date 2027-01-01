"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { assetPath } from "@/lib/paths";

interface MaterialItem {
  slug: string;
  name: string;
  image: string;
  className?: string;
}

const MATERIALS: MaterialItem[] = [
  { slug: "cachemire", name: "Cachemire", image: "/images/texture-cachemire.webp" },
  { slug: "coton", name: "Coton", image: "/images/texture-oxford.webp" },
  { slug: "cuir", name: "Cuir", image: "/images/texture-cuir.webp" },
  {
    slug: "daim",
    name: "Daim",
    image: "/images/texture-cuir.webp",
    className: "brightness-110 saturate-75",
  },
  {
    slug: "flanelle",
    name: "Flanelle",
    image: "/images/texture-laine.webp",
    className: "contrast-95 brightness-110",
  },
  { slug: "laine", name: "Laine", image: "/images/texture-laine.webp" },
  { slug: "lin", name: "Lin", image: "/images/texture-lin.webp" },
];

export function MaterialCarousel() {
  const railRef = useRef<HTMLDivElement>(null);

  function scrollBy(direction: -1 | 1) {
    if (!railRef.current) return;
    railRef.current.scrollBy({
      left: direction * 240,
      behavior: "smooth",
    });
  }

  return (
    <div className="mx-auto max-w-7xl px-5 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#66635E]">Parcourir par matière</p>
          <h2 className="mt-1 font-serif text-3xl text-[#111110] md:text-4xl">
            Matières
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Défiler vers la gauche"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C9C4BA] bg-white text-[#111110] transition-colors hover:border-[#111110]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Défiler vers la droite"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C9C4BA] bg-white text-[#111110] transition-colors hover:border-[#111110]"
          >
            <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
          </button>
          <Link
            href="/catalogue"
            className="ml-2 hidden items-center gap-1 text-xs font-medium text-[#111110] underline underline-offset-4 sm:inline-flex"
          >
            Tout voir
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Carrousel manuel compact et fluide (mobile + desktop) */}
      <div
        ref={railRef}
        className="no-scrollbar mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
      >
        {MATERIALS.map((mat) => (
          <Link
            key={mat.slug}
            href={`/catalogue?material=${mat.slug}`}
            className="group w-[40vw] max-w-[190px] shrink-0 snap-start"
          >
            <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#E5E2DC]">
              <img
                src={assetPath(mat.image)}
                alt={mat.name}
                loading="lazy"
                decoding="async"
                className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${mat.className ?? ""}`}
              />
            </div>
            <p className="mt-2.5 text-sm font-medium text-[#111110]">
              {mat.name}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
