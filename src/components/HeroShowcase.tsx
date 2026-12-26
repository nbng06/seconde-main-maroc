"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { assetPath } from "@/lib/paths";
import { EDITORIAL_EASE, MaskedLine } from "@/components/MotionPrimitives";

const OUTFITS = [
  {
    key: "sartorial",
    label: "Sartorial",
    image: "/images/hero-man.jpg",
    alt: "Look sartorial — blazer croisé gris anthracite, pull écru et mocassins en daim",
  },
  {
    key: "casual",
    label: "Casual",
    image: "/images/hero-man-casual.jpg",
    alt: "Look casual — cardigan en coton beige, chemise Oxford blanche, jean brut et baskets",
  },
  {
    key: "british",
    label: "British",
    image: "/images/hero-man-british.jpg",
    alt: "Look british — veste huilée olive, col roulé gris, chino camel et bottines Chelsea",
  },
];

export function HeroShowcase() {
  const trackRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  // Crossfades pilotés directement par le scroll (0 -> 0.5 -> 1)
  const opacity0 = useTransform(scrollYProgress, [0, 0.28, 0.44], [1, 1, 0]);
  const opacity1 = useTransform(
    scrollYProgress,
    [0.24, 0.42, 0.62, 0.78],
    [0, 1, 1, 0]
  );
  const opacity2 = useTransform(scrollYProgress, [0.58, 0.76, 1], [0, 1, 1]);
  const opacities = [opacity0, opacity1, opacity2];

  const progressScaleX = useTransform(scrollYProgress, [0, 1], [0.15, 1]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (latest < 0.34) setActiveIndex(0);
    else if (latest < 0.68) setActiveIndex(1);
    else setActiveIndex(2);
  });

  return (
    <section
      ref={trackRef}
      className="relative h-[250svh] border-b border-[#E5E2DC] bg-[#F3F2EE]"
    >
      {/* Scène épinglée : le texte reste fixe, seule la tenue change au scroll */}
      <div className="sticky top-16 h-[calc(100svh-4rem)] min-h-[540px] w-full overflow-hidden bg-[#F3F2EE]">
        {/* Couches superposées du même mannequin */}
        <div className="absolute inset-0">
          {OUTFITS.map((outfit, idx) => (
            <motion.div
              key={outfit.key}
              style={{ opacity: opacities[idx] }}
              className="absolute inset-0 will-change-[opacity]"
            >
              <img
                src={assetPath(outfit.image)}
                alt={outfit.alt}
                className="h-full w-full object-cover object-[76%_top] md:object-contain md:object-right-bottom"
              />
            </motion.div>
          ))}
        </div>

        {/* Voile discret pour lisibilité mobile & desktop */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#F3F2EE]/95 via-[#F3F2EE]/20 to-transparent md:bg-gradient-to-r md:from-[#F3F2EE]/90 md:via-[#F3F2EE]/15 md:to-transparent" />

        {/* Contenu fixe à gauche */}
        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-5 pb-10 pt-12 md:justify-center md:px-8 md:pb-0">
          <div className="max-w-xl">
            <h1 className="font-serif text-[clamp(3rem,7vw,5.8rem)] font-normal leading-[0.96] tracking-[-0.025em] text-[#111110]">
              <MaskedLine delay={0.04}>Seconde main,</MaskedLine>
              <MaskedLine delay={0.14} className="italic">
                seconde vie.
              </MaskedLine>
            </h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3, ease: EDITORIAL_EASE }}
              className="mt-5 max-w-md text-sm leading-relaxed text-[#4F4C47] md:text-base"
            >
              Les grandes pièces méritent de durer. Achetez et vendez des
              vêtements de marque sélectionnés avec soin.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.42, ease: EDITORIAL_EASE }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Link
                href="/deposer"
                className="inline-flex items-center gap-2 rounded-full bg-[#111110] px-6 py-3 text-xs font-medium text-[#FAF9F6] transition-transform hover:-translate-y-0.5"
              >
                Commencer à vendre
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/comment-ca-marche"
                className="inline-flex items-center gap-2 rounded-full border border-[#111110]/25 bg-[#FAF9F6]/70 px-6 py-3 text-xs font-medium text-[#111110] backdrop-blur-sm transition-colors hover:border-[#111110]"
              >
                Comment ça marche
              </Link>
            </motion.div>

            {/* Indicateur discret de la tenue active au scroll */}
            <div className="mt-8 flex items-center gap-3 text-[11px] uppercase tracking-[0.18em] text-[#66635E]">
              <span>{OUTFITS[activeIndex].label}</span>
              <span className="relative h-px w-20 overflow-hidden bg-[#C9C4BA]">
                <motion.span
                  style={{ scaleX: progressScaleX }}
                  className="absolute inset-0 origin-left bg-[#111110]"
                />
              </span>
              <span className="hidden text-[10px] tracking-[0.14em] opacity-70 sm:inline">
                Défiler
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
