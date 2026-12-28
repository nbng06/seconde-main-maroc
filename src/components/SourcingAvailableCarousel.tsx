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
  condition: string;
  metaLine?: string;
  sizeLine: string;
  image: string;
  imageClassName?: string;
}

const AVAILABLE_PIECES: AvailablePiece[] = [
  {
    id: "pal-zileri-loro-piana",
    brand: "Pal Zileri",
    title: "Manteau camel — Tissu Loro Piana",
    condition: "Excellent état",
    metaLine: "100 % laine · Pièce rare",
    sizeLine: "Taille M · Mesures sur demande",
    image: "/images/sourcing-pal-zileri.jpg",
  },
  {
    id: "on-cloudsurfer-max",
    brand: "On",
    title: "Cloudsurfer Max blanche",
    condition: "Excellent état",
    sizeLine: "Taille 43",
    image: "/images/sourcing-on-cloudsurfer.jpg",
  },
  {
    id: "hugo-boss-trousers",
    brand: "Hugo Boss",
    title: "Pantalon fuselé gris",
    condition: "Très bon état",
    metaLine: "100 % laine",
    sizeLine: "Taille 42 · Mesures sur demande",
    image: "/images/sourcing-boss-trousers.jpg",
  },
  {
    id: "boggi-milano-shirt",
    brand: "Boggi Milano",
    title: "Chemise blanche",
    condition: "Très bon état",
    sizeLine: "Taille M · Mesures sur demande",
    image: "/images/texture-oxford.jpg",
  },
  {
    id: "polo-rl-shirt",
    brand: "Polo Ralph Lauren",
    title: "Chemise blanche",
    condition: "Très bon état",
    sizeLine: "Taille M · Mesures sur demande",
    image: "/images/texture-oxford.jpg",
    imageClassName: "brightness-95 contrast-105 scale-105",
  },
  {
    id: "polo-rl-sport-zip",
    brand: "Polo Ralph Lauren Sport",
    title: "Veste zippée à capuche grise",
    condition: "Très bon état",
    sizeLine: "Mesures sur demande",
    image: "/images/texture-laine.jpg",
    imageClassName: "brightness-110 saturate-50",
  },
];

function buildPieceWhatsAppUrl(piece: AvailablePiece): string {
  const details = [piece.metaLine, piece.sizeLine, piece.condition]
    .filter(Boolean)
    .join(" · ");

  const message = [
    `Bonjour Sahla,`,
    `Je suis intéressé(e) par la pièce disponible dans la sélection Sourcing :`,
    `• ${piece.brand} — ${piece.title}`,
    `• ${details}`,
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

              {piece.metaLine && (
                <p className="mt-1.5 text-xs text-[#66635E]">{piece.metaLine}</p>
              )}

              <p className={`${piece.metaLine ? "mt-1" : "mt-1.5"} text-xs text-[#66635E]`}>
                {piece.sizeLine}
              </p>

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
