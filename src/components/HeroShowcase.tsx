"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { assetPath } from "@/lib/paths";
import { EDITORIAL_EASE, MaskedLine } from "@/components/MotionPrimitives";

export function HeroShowcase() {
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden border-b border-[#E5E2DC] bg-[#F3F2EE]"
    >
      <div className="relative h-[calc(100svh-4rem)] min-h-[560px] w-full">
        {/* Portrait homme studio épuré (façon ORLA) */}
        <motion.div
          style={{ y: imageY }}
          className="absolute inset-0"
        >
          <img
            src={assetPath("/images/hero-man.jpg")}
            alt="Silhouette masculine en blazer gris anthracite, pull écru, pantalon à pinces et mocassins en daim"
            className="h-full w-full object-cover object-[76%_top] md:object-center"
          />
        </motion.div>

        {/* Léger voile côté gauche sur mobile pour une lisibilité parfaite */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#F3F2EE]/95 via-[#F3F2EE]/25 to-transparent md:bg-gradient-to-r md:from-[#F3F2EE]/80 md:via-[#F3F2EE]/15 md:to-transparent" />

        {/* Typographie épurée à gauche */}
        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-5 pb-12 pt-16 md:justify-center md:px-8 md:pb-0">
          <div className="max-w-xl">
            <h1 className="font-serif text-[clamp(3.1rem,7.2vw,5.9rem)] font-normal leading-[0.96] tracking-[-0.025em] text-[#111110]">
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
