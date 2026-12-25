"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { assetPath } from "@/lib/paths";
import { EDITORIAL_EASE, MaskedLine } from "@/components/MotionPrimitives";

const SCENES = [
  {
    index: "01",
    label: "Atelier",
    image: "/images/hero-editorial.jpg",
    alt: "Manteau en cachemire camel, chemise coton Oxford et mocassins en cuir",
  },
  {
    index: "02",
    label: "Matières",
    image: "/images/sourcing-europe.jpg",
    alt: "Tissu en laine vierge, cravate en soie et ciseaux de tailleur",
  },
  {
    index: "03",
    label: "Détail",
    image: "/images/texture-cuir.jpg",
    alt: "Mocassins en cuir box-calf tabac",
  },
];

export function HeroShowcase() {
  const [active, setActive] = useState(0);
  const current = SCENES[active];
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.06]);

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden border-b border-[#E5E2DC] bg-[#111110]"
    >
      <div className="relative min-h-[78vh] w-full md:min-h-[85vh]">
        <motion.div
          style={{ y: imageY, scale: imageScale }}
          className="absolute inset-0"
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={current.index}
              src={assetPath(current.image)}
              alt={current.alt}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 0.86, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: EDITORIAL_EASE }}
              className="h-full w-full object-cover object-center"
            />
          </AnimatePresence>
        </motion.div>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111110]/85 via-[#111110]/30 to-[#111110]/15" />

        <div className="relative z-10 mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-end px-5 pb-12 pt-28 md:min-h-[85vh] md:px-8 md:pb-16">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
                className="mb-4 text-xs font-medium tracking-[0.16em] text-[#FAF9F6]/80 uppercase"
              >
                Maroc · Vêtements originaux uniquement
              </motion.p>
              <h1 className="font-serif text-[clamp(3rem,7.2vw,5.8rem)] font-normal leading-[0.98] tracking-[-0.02em] text-[#FAF9F6]">
                <MaskedLine delay={0.04}>Seconde main,</MaskedLine>
                <MaskedLine delay={0.14} className="italic">
                  seconde vie.
                </MaskedLine>
              </h1>
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.32, ease: EDITORIAL_EASE }}
                className="mt-5 max-w-lg text-sm leading-relaxed text-[#FAF9F6]/88 md:text-[15px]"
              >
                De vraies marques, de vraies matières, sans pub ni faux. Chaque
                pièce est publiée avec son étiquette de marque et son étiquette
                de composition en photo.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.44, ease: EDITORIAL_EASE }}
                className="mt-8 flex flex-wrap items-center gap-3"
              >
                <Link
                  href="/deposer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#FAF9F6] px-6 py-3 text-xs font-medium text-[#111110] transition-transform hover:-translate-y-0.5"
                >
                  Commencer à vendre
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/comment-ca-marche"
                  className="inline-flex items-center gap-2 rounded-full border border-[#FAF9F6]/50 bg-[#111110]/20 px-6 py-3 text-xs font-medium text-[#FAF9F6] backdrop-blur-sm transition-colors hover:bg-[#FAF9F6]/15"
                >
                  Comment ça marche
                </Link>
              </motion.div>
            </div>

            {/* Sélecteur d'ambiance discret esprit ORLA */}
            <div className="flex items-center gap-2">
              {SCENES.map((scene, i) => {
                const isSelected = i === active;
                return (
                  <button
                    key={scene.index}
                    type="button"
                    onClick={() => setActive(i)}
                    className={`rounded-full px-3.5 py-1.5 text-[11px] transition-colors ${
                      isSelected
                        ? "bg-[#FAF9F6] font-medium text-[#111110]"
                        : "border border-[#FAF9F6]/30 text-[#FAF9F6]/80 hover:border-[#FAF9F6]/70"
                    }`}
                  >
                    <span className="mr-1 opacity-60">{scene.index}</span>
                    {scene.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
