"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { assetPath } from "@/lib/paths";
import { EDITORIAL_EASE, MaskedLine } from "@/components/MotionPrimitives";

const OUTFITS = [
  {
    key: "sartorial",
    image: "/images/hero-man.webp",
    alt: "Look sartorial — blazer croisé gris anthracite, pull écru et mocassins en daim",
  },
  {
    key: "casual",
    image: "/images/hero-man-casual.webp",
    alt: "Look casual — cardigan en coton beige, chemise Oxford blanche, jean brut et baskets",
  },
  {
    key: "british",
    image: "/images/hero-man-british.webp",
    alt: "Look british — veste huilée olive, col roulé gris, chino camel et bottines Chelsea",
  },
  {
    key: "sport",
    image: "/images/hero-man-sport.webp",
    alt: "Look sport — veste technique noire, jogger anthracite et baskets running",
  },
];

export function HeroShowcase() {
  const trackRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  // 4 tenues avec paliers confortables sur 520svh pour un scroll posé et maîtrisé
  const opacity0 = useTransform(scrollYProgress, [0, 0.2, 0.28], [1, 1, 0]);
  const opacity1 = useTransform(
    scrollYProgress,
    [0.2, 0.28, 0.48, 0.56],
    [0, 1, 1, 0]
  );
  const opacity2 = useTransform(
    scrollYProgress,
    [0.48, 0.56, 0.74, 0.82],
    [0, 1, 1, 0]
  );
  const opacity3 = useTransform(scrollYProgress, [0.74, 0.82, 1], [0, 1, 1]);
  const opacities = [opacity0, opacity1, opacity2, opacity3];

  return (
    <section
      ref={trackRef}
      className="relative h-[520svh] border-b border-[#E5E2DC] bg-[#ECEAE6]"
    >
      <div className="sticky top-16 min-h-[calc(100svh-4rem)] w-full overflow-x-clip bg-[#ECEAE6] lg:h-[calc(100svh-4rem)] lg:overflow-hidden">
        {/* Images ancrées à droite à partir de lg (1024px) pour éviter toute collision texte/mannequin en tablette portrait */}
        <div className="absolute inset-0 overflow-hidden">
          {OUTFITS.map((outfit, idx) => (
            <motion.div
              key={outfit.key}
              style={{ opacity: opacities[idx] }}
              className="absolute inset-0 flex items-end justify-end will-change-[opacity]"
            >
              <img
                src={assetPath(outfit.image)}
                alt={outfit.alt}
                loading={idx === 0 ? "eager" : "lazy"}
                decoding="async"
                fetchPriority={idx === 0 ? "high" : "low"}
                className="h-full w-full object-cover object-[72%_top] lg:w-auto lg:max-w-none lg:object-contain lg:[mask-image:linear-gradient(to_right,transparent_0%,transparent_6%,black_44%,black_100%)] lg:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,transparent_6%,black_44%,black_100%)]"
              />
            </motion.div>
          ))}
        </div>

        {/* Voile mobile et tablette portrait pour une lisibilité nette du texte sur la tenue */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-[#ECEAE6] via-[#ECEAE6]/92 via-55% to-transparent lg:hidden" />

        {/* Contenu fixe à gauche (desktop >= 1024px) ou en bas sur voile (mobile/tablette) */}
        <div className="relative z-10 mx-auto flex min-h-[calc(100svh-4rem)] max-w-7xl flex-col justify-end px-4 pb-8 pt-12 sm:px-6 lg:h-full lg:justify-center lg:px-8 lg:pb-0">
          <div className="min-w-0 max-w-xl">
            <h1 className="max-w-full break-words font-serif text-[clamp(2rem,7vw,5.6rem)] font-normal leading-[1.04] tracking-[-0.025em] text-[#111110]">
              <MaskedLine delay={0}>Seconde main,</MaskedLine>
              <MaskedLine delay={0.08} className="italic">
                seconde vie.
              </MaskedLine>
            </h1>
            <motion.p
              initial={{ opacity: 0.92, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14, ease: EDITORIAL_EASE }}
              className="mt-6 max-w-md text-sm leading-relaxed text-[#2E2C29] md:text-base lg:text-[#4F4C47]"
            >
              Les grandes pièces méritent de durer. Achetez et vendez des
              vêtements de marque sélectionnés avec soin.
            </motion.p>

            <motion.div
              initial={{ opacity: 0.92, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2, ease: EDITORIAL_EASE }}
              className="mt-7 flex flex-wrap items-center gap-3"
            >
              <Link
                href="/deposer"
                className="inline-flex max-w-full items-center justify-center gap-2 rounded-full bg-[#111110] px-5 py-3 text-center text-xs font-medium text-[#FAF9F6] transition-transform hover:-translate-y-0.5 sm:px-6"
              >
                <span>Commencer à vendre</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
              <Link
                href="/comment-ca-marche"
                className="inline-flex max-w-full items-center justify-center gap-2 rounded-full border border-[#111110]/25 bg-[#FAF9F6]/85 px-5 py-3 text-center text-xs font-medium text-[#111110] backdrop-blur-sm transition-colors hover:border-[#111110] sm:px-6"
              >
                <span>Comment ça marche</span>
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
