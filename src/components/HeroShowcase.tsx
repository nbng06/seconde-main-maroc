"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { assetPath } from "@/lib/paths";
import { EDITORIAL_EASE, MaskedLine } from "@/components/MotionPrimitives";

const LOOKS = [
  {
    id: "demo-101",
    index: "01",
    label: "Cachemire",
    brand: "Loro Piana",
    title: "Manteau droit camel",
    price: "4 800 MAD",
    city: "Casablanca",
    image: "/images/hero-editorial.jpg",
  },
  {
    id: "demo-102",
    index: "02",
    label: "Laine vierge",
    brand: "Boggi Milano",
    title: "Blazer croisé marine",
    price: "1 850 MAD",
    city: "Casablanca",
    image: "/images/sourcing-europe.jpg",
  },
  {
    id: "demo-106",
    index: "03",
    label: "Cuir box-calf",
    brand: "J.M. Weston",
    title: "Mocassins penny loafer",
    price: "3 200 MAD",
    city: "Casablanca",
    image: "/images/texture-cuir.jpg",
  },
];

export function HeroShowcase() {
  const [active, setActive] = useState(0);
  const current = LOOKS[active];
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden border-b border-[#E5E2DC] bg-[#111110]"
    >
      <div className="relative min-h-[78vh] w-full md:min-h-[86vh]">
        {/* Fond animé avec crossfade et parallaxe */}
        <motion.div
          style={{ y: imageY, scale: imageScale }}
          className="absolute inset-0"
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={current.id}
              src={assetPath(current.image)}
              alt={`${current.brand} — ${current.title}`}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 0.88, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
              className="h-full w-full object-cover object-center"
            />
          </AnimatePresence>
        </motion.div>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111110]/85 via-[#111110]/20 to-[#111110]/10" />

        {/* Contenu principal */}
        <div className="relative z-10 mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-end px-5 pb-10 pt-24 md:min-h-[86vh] md:px-8 md:pb-16">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="mb-4 text-xs font-medium tracking-[0.14em] text-[#FAF9F6]/75 uppercase">
                Casablanca · Rabat
              </p>
              <h1 className="font-serif text-[clamp(2.8rem,7vw,5.6rem)] font-normal leading-[0.98] tracking-[-0.02em] text-[#FAF9F6]">
                <MaskedLine delay={0.05}>Seconde main.</MaskedLine>
                <MaskedLine delay={0.16} className="italic">
                  Matières nobles.
                </MaskedLine>
              </h1>
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.35, ease: EDITORIAL_EASE }}
                className="mt-5 max-w-md text-sm leading-relaxed text-[#FAF9F6]/85 md:text-[15px]"
              >
                Cachemire, laine vierge, coton Oxford, lin, soie et cuir. Chaque
                pièce montre ses étiquettes de marque et de composition.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.45, ease: EDITORIAL_EASE }}
                className="mt-7 flex flex-wrap items-center gap-3"
              >
                <Link
                  href="/catalogue"
                  className="inline-flex items-center gap-2 rounded-full bg-[#FAF9F6] px-6 py-3 text-xs font-medium text-[#111110] transition-transform hover:-translate-y-0.5"
                >
                  Parcourir
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/deposer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#FAF9F6]/45 bg-[#111110]/20 px-6 py-3 text-xs font-medium text-[#FAF9F6] backdrop-blur-sm transition-colors hover:bg-[#FAF9F6]/15"
                >
                  Vendre une pièce
                </Link>
              </motion.div>
            </div>

            {/* Sélecteur de look interactif (esprit ORLA) */}
            <div className="flex flex-col gap-3 lg:items-end">
              <div className="flex items-center gap-2">
                {LOOKS.map((look, i) => {
                  const isSelected = i === active;
                  return (
                    <button
                      key={look.id}
                      type="button"
                      onClick={() => setActive(i)}
                      className={`relative rounded-full px-3.5 py-1.5 text-[11px] transition-colors ${
                        isSelected
                          ? "bg-[#FAF9F6] text-[#111110] font-medium"
                          : "border border-[#FAF9F6]/30 text-[#FAF9F6]/80 hover:border-[#FAF9F6]/70"
                      }`}
                    >
                      <span className="mr-1 opacity-60">{look.index}</span>
                      {look.label}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                >
                  <Link
                    href={`/annonces/${current.id}`}
                    className="group flex items-center gap-4 rounded-2xl border border-[#FAF9F6]/20 bg-[#111110]/45 px-4 py-3 text-[#FAF9F6] backdrop-blur-md transition-colors hover:bg-[#111110]/65"
                  >
                    <div>
                      <p className="text-[11px] text-[#FAF9F6]/65">
                        {current.brand} · {current.city}
                      </p>
                      <p className="text-sm font-medium">
                        {current.title} — {current.price}
                      </p>
                    </div>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FAF9F6]/15 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </Link>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
