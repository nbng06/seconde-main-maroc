"use client";

import { useRef } from "react";
import { ArrowLeft, ArrowRight, MessageCircle } from "lucide-react";
import { assetPath } from "@/lib/paths";

const DEFAULT_WHATSAPP =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/[^0-9]/g, "") ||
  "33646371007";

interface AvailablePiece {
  id: string;
  brand: string;
  title: string;
  details: string[];
  condition: string;
  image: string;
  imageClassName?: string;
  note?: string;
  isMacro?: boolean;
}

const AVAILABLE_PIECES: AvailablePiece[] = [
  {
    id: "pal-zileri-loro-piana",
    brand: "Pal Zileri",
    title: "Manteau camel — Tissu Loro Piana",
    details: ["100 % laine", "Coupe droite"],
    condition: "Excellent état",
    image: "/images/sourcing-pal-zileri.jpg",
    note: "Pièce rare · prix sur demande",
  },
  {
    id: "on-cloudsurfer-max",
    brand: "On",
    title: "Cloudsurfer Max blanche",
    details: ["Running / quotidien", "Coloris blanc"],
    condition: "Excellent état",
    image: "/images/sourcing-on-cloudsurfer.jpg",
    note: "Taille et prix sur WhatsApp",
  },
  {
    id: "hugo-boss-trousers",
    brand: "Hugo Boss",
    title: "Pantalon fuselé gris",
    details: ["100 % laine", "Style tailleur"],
    condition: "Très bon état",
    image: "/images/sourcing-boss-trousers.jpg",
    note: "Mesures sur demande",
  },
  {
    id: "boggi-milano-shirt",
    brand: "Boggi Milano",
    title: "Chemise blanche",
    details: ["Taille M", "Coloris blanc"],
    condition: "Très bon état",
    image: "/images/texture-oxford.jpg",
    isMacro: true,
    note: "Photos réelles sur WhatsApp",
  },
  {
    id: "polo-rl-shirt",
    brand: "Polo Ralph Lauren",
    title: "Chemise blanche",
    details: ["Taille M", "Coloris blanc"],
    condition: "Très bon état",
    image: "/images/texture-oxford.jpg",
    imageClassName: "brightness-95 contrast-105 scale-105",
    isMacro: true,
    note: "Photos réelles sur WhatsApp",
  },
  {
    id: "polo-rl-sport-zip",
    brand: "Polo Ralph Lauren Sport",
    title: "Veste zippée à capuche grise",
    details: ["Sport / casual", "Coloris gris"],
    condition: "Très bon état",
    image: "/images/texture-laine.jpg",
    imageClassName: "brightness-110 saturate-50",
    isMacro: true,
    note: "Photos réelles sur WhatsApp",
  },
];

function buildPieceWhatsAppUrl(piece: AvailablePiece): string {
  const message = [
    `Bonjour Sahla,`,
    `Je suis intéressé(e) par la pièce disponible dans la sélection Sourcing :`,
    `• ${piece.brand} — ${piece.title}`,
    `• ${piece.details.join(" · ")} (${piece.condition})`,
    `Pouvez-vous m’envoyer les photos réelles, les mesures et le prix en MAD ?`,
  ].join("\n");

  return `https://wa.me/${DEFAULT_WHATSAPP}?text=${encodeURIComponent(message)}`;
}

export function SourcingAvailableCarousel() {
  const railRef = useRef<HTMLDivElement>(null);

  function scrollBy(direction: -1 | 1) {
    if (!railRef.current) return;
    railRef.current.scrollBy({
      left: direction * 300,
      behavior: "smooth",
    });
  }

  return (
    <section className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#66635E]">
            En stock · Pièces déjà sourcées
          </p>
          <h2 className="mt-1 font-serif text-3xl text-[#111110] md:text-4xl">
            Actuellement disponible
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Pièces précédentes"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C9C4BA] bg-white text-[#111110] transition-colors hover:border-[#111110]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Pièces suivantes"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C9C4BA] bg-white text-[#111110] transition-colors hover:border-[#111110]"
          >
            <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </div>
      </div>

      <div
        ref={railRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
      >
        {AVAILABLE_PIECES.map((piece) => (
          <article
            key={piece.id}
            className="flex w-[74vw] max-w-[260px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-[#E5E2DC] bg-white"
          >
            <div className="relative aspect-[3/4] overflow-hidden bg-[#F2F0EB]">
              <img
                src={assetPath(piece.image)}
                alt={`${piece.brand} — ${piece.title}`}
                className={`h-full w-full object-cover transition-transform duration-500 ease-out hover:scale-105 ${piece.imageClassName ?? ""}`}
              />
              {piece.isMacro && (
                <span className="absolute bottom-3 left-3 rounded-full bg-[#FAF9F6]/90 px-2.5 py-1 text-[10px] font-medium tracking-wide text-[#111110] backdrop-blur-sm">
                  Aperçu matière
                </span>
              )}
            </div>

            <div className="flex flex-1 flex-col p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#111110]">
                  {piece.brand}
                </p>
                <span className="shrink-0 text-[11px] text-[#66635E]">
                  {piece.condition}
                </span>
              </div>

              <h3 className="mt-1 font-serif text-lg leading-snug text-[#111110]">
                {piece.title}
              </h3>

              <p className="mt-1.5 text-xs text-[#66635E]">
                {piece.details.join(" · ")}
              </p>

              {piece.note && (
                <p className="mt-2 text-[11px] text-[#8E8A82]">{piece.note}</p>
              )}

              <div className="mt-auto pt-4">
                <a
                  href={buildPieceWhatsAppUrl(piece)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#111110] bg-[#111110] px-4 py-2 text-xs font-medium text-[#FAF9F6] transition-colors hover:bg-[#2A2927]"
                >
                  <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.6} />
                  Demander le prix
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>

      <p className="text-xs leading-relaxed text-[#66635E]">
        Ces pièces sont déjà sourcées et disponibles en exemplaire unique. Les
        photos réelles avec étiquettes, les mesures à plat et le prix en MAD
        sont transmis directement sur WhatsApp.
      </p>
    </section>
  );
}
