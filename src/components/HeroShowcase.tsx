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
    image: "/images/hero-man.jpg",
    alt: "Look sartorial — blazer croisé gris anthracite, pull écru et mocassins en daim",
  },
  {
    key: "casual",
    image: "/images/hero-man-casual.jpg",
    alt: "Look casual — cardigan en coton beige, chemise Oxford blanche, jean brut et baskets",
  },
  {
    key: "british",
    image: "/images/hero-man-british.jpg",
    alt: "Look british — veste huilée olive, col roulé gris, chino camel et bottines Chelsea",
  },
];

export function HeroShowcase() {
  const trackRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  // Paliers plus longs pour une vraie résistance au scroll avant chaque fondu
  const opacity0 = useTransform(scrollYProgress, [0, 0.28, 0.42], [1, 1, 0]);
  const opacity1 = useTransform(
    scrollYProgress,
    [0.26, 0.40, 0.64, 0.78],
    [0, 1, 1, 0]
  );
  const opacity2 = useTransform(scrollYProgress, [0.62, 0.76, 1], [0, 1, 1]);
  const opacities = [opacity0, opacity1, opacity2];

  return (
    <section
      ref={trackRef}
      className="relative h-[420svh] border-b border-[#E5E2DC]"
      style={{
        background:
          "linear-gradient(to bottom, #E4E3DE 0%, #E9E8E4 50%, #F1F0EC 100%)",
      }}
    >
      {/* Scène épinglée : le texte reste fixe, seule la tenue change doucement au scroll */}
      <div
        className="sticky top-16 h-[calc(100svh-4rem)] min-h-[540px] w-full overflow-hidden"
        style={{
          background:
            "linear-gradient(to bottom, #E4E3DE 0%, #E9E8E4 50%, #F1F0EC 100%)",
        }}
      >
        {/* Couches superposées avec fondu latéral invisible */}
        <div className="absolute inset-0 md:[mask-image:linear-gradient(to_right,transparent_0%,black_24%,black_100%)] md:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_24%,black_100%)]">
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

        {/* Léger voile uniquement sur mobile pour la lisibilité du texte */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#F1F0EC]/95 via-[#F1F0EC]/25 to-transparent md:hidden" />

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
          </div>
        </div>
      </div>
    </section>
  );
}
