"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { assetPath } from "@/lib/paths";
import { getSupabaseClient } from "@/lib/supabase/client";
import { WhatsAppContactButton } from "@/components/WhatsAppContactButton";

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
}

const AVAILABLE_PIECES: AvailablePiece[] = [
  {
    id: "pal-zileri-loro-piana",
    brand: "Pal Zileri",
    title: "Manteau camel — Tissu Loro Piana",
    condition: "Excellent état",
    metaLine: "100 % laine · Pièce rare",
    sizeLine: "Taille M · Mesures sur demande",
    image: "/images/sourcing-pal-zileri.webp",
  },
  {
    id: "on-cloudsurfer-max",
    brand: "On",
    title: "Cloudsurfer Max blanche",
    condition: "Excellent état",
    metaLine: "Avec boîte d’origine",
    sizeLine: "Taille 43",
    image: "/images/sourcing-on-cloudsurfer.webp",
  },
  {
    id: "rl-cashmere-half-zip",
    brand: "Polo by Ralph Lauren",
    title: "Pull demi-zip marine",
    condition: "Très bon état",
    metaLine: "100 % cachemire · Fil italien",
    sizeLine: "Taille M · Mesures sur demande",
    image: "/images/sourcing-rl-cashmere-zip.webp",
  },
  {
    id: "ballantyne-crew-grey",
    brand: "Ballantyne",
    title: "Pull col rond gris chiné",
    condition: "Très bon état",
    metaLine: "70 % laine, 30 % cachemire",
    sizeLine: "Mesures sur demande",
    image: "/images/sourcing-ballantyne-crew.webp",
  },
  {
    id: "hugo-boss-trousers",
    brand: "Hugo Boss",
    title: "Pantalon à pinces gris anthracite",
    condition: "Très bon état",
    metaLine: "100 % laine vierge",
    sizeLine: "Taille 42 · Mesures sur demande",
    image: "/images/sourcing-boss-trousers.webp",
  },
  {
    id: "ralph-lauren-white-shirt",
    brand: "Ralph Lauren",
    title: "Chemise blanche bouton-down",
    condition: "Très bon état",
    metaLine: "100 % coton · Non-Iron",
    sizeLine: "Taille M (39) · Mesures sur demande",
    image: "/images/sourcing-rl-white-shirt.webp",
  },
  {
    id: "polo-rl-performance-zip",
    brand: "Polo Ralph Lauren",
    title: "Veste zippée à capuche grise",
    condition: "Très bon état",
    metaLine: "58 % polyester, 42 % coton",
    sizeLine: "Taille L · Mesures sur demande",
    image: "/images/sourcing-rl-performance-hoodie.webp",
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
  const [pieces, setPieces] = useState<AvailablePiece[]>(AVAILABLE_PIECES);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    let mounted = true;
    supabase
      .from("sourcing_inventory")
      .select("slug, brand_name, title, condition_label, meta_line, size_line, image_url")
      .eq("is_available", true)
      .order("sort_order", { ascending: true })
      .then(({ data, error }) => {
        if (!mounted || error || !data || data.length === 0) return;
        setPieces(
          data.map((row) => ({
            id: row.slug as string,
            brand: row.brand_name as string,
            title: row.title as string,
            condition: row.condition_label as string,
            metaLine: (row.meta_line as string | null) ?? undefined,
            sizeLine: row.size_line as string,
            image: row.image_url as string,
          }))
        );
      });

    return () => {
      mounted = false;
    };
  }, []);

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
        <h2 className="font-serif text-3xl text-[#111110] md:text-4xl">
          Actuellement disponible
        </h2>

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
        {pieces.map((piece) => (
          <article
            key={piece.id}
            className="flex w-[74vw] max-w-[260px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-[#E5E2DC] bg-white"
          >
            <div className="relative aspect-[3/4] overflow-hidden bg-[#F2F0EB]">
              <img
                src={assetPath(piece.image)}
                alt={`${piece.brand} — ${piece.title}`}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-500 ease-out hover:scale-105"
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
                <WhatsAppContactButton
                  href={buildPieceWhatsAppUrl(piece)}
                  label="Demander le prix"
                  lockedLabel="Se connecter pour demander le prix"
                  promptTitle="Connectez-vous pour demander le prix"
                  promptDescription="Créez un compte gratuitement ou connectez-vous pour recevoir les photos, mesures et le prix sur WhatsApp."
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#111110] bg-[#111110] px-4 py-2 text-xs font-medium text-[#FAF9F6] transition-colors hover:bg-[#2A2927]"
                  lockedClassName="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#C9C4BA] bg-[#F2F0EB] px-4 py-2 text-xs font-medium text-[#4F4C47] transition-colors hover:border-[#111110] hover:text-[#111110]"
                  iconClassName="h-3.5 w-3.5 shrink-0"
                />
              </div>
            </div>
          </article>
        ))}
      </div>

      <p className="text-xs leading-relaxed text-[#66635E]">
        Ces pièces sont disponibles en exemplaire unique. Les photos détaillées,
        les mesures à plat et le prix en MAD sont transmis sur WhatsApp.
      </p>
    </section>
  );
}
