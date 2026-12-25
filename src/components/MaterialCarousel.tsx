"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { assetPath } from "@/lib/paths";

gsap.registerPlugin(useGSAP);

interface MaterialItem {
  slug: string;
  name: string;
  image: string;
  className?: string;
}

const MATERIALS: MaterialItem[] = [
  { slug: "cachemire", name: "Cachemire", image: "/images/texture-cachemire.jpg" },
  { slug: "coton", name: "Coton", image: "/images/texture-oxford.jpg" },
  { slug: "cuir", name: "Cuir", image: "/images/texture-cuir.jpg" },
  {
    slug: "daim",
    name: "Daim",
    image: "/images/texture-cuir.jpg",
    className: "brightness-110 saturate-75",
  },
  {
    slug: "flanelle",
    name: "Flanelle",
    image: "/images/texture-laine.jpg",
    className: "contrast-95 brightness-110",
  },
  { slug: "laine", name: "Laine", image: "/images/texture-laine.jpg" },
  { slug: "lin", name: "Lin", image: "/images/texture-lin.jpg" },
];

export function MaterialCarousel() {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const [paused, setPaused] = useState(false);

  useGSAP(
    () => {
      const track = trackRef.current;
      if (!track) return;
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReduced) return;

      tweenRef.current = gsap.to(track, {
        xPercent: -50,
        duration: 38,
        ease: "none",
        repeat: -1,
      });
    },
    { scope: containerRef }
  );

  function handlePause(shouldPause: boolean) {
    setPaused(shouldPause);
    if (!tweenRef.current) return;
    if (shouldPause) {
      gsap.to(tweenRef.current, { timeScale: 0, duration: 0.45, ease: "power2.out" });
    } else {
      gsap.to(tweenRef.current, { timeScale: 1, duration: 0.45, ease: "power2.out" });
    }
  }

  function nudge(direction: -1 | 1) {
    const tween = tweenRef.current;
    if (!tween) return;
    const target = Math.max(0, Math.min(1, tween.progress() + direction * 0.14));
    gsap.to(tween, { progress: target, duration: 0.6, ease: "power3.out" });
  }

  const duplicated = [...MATERIALS, ...MATERIALS];

  return (
    <div ref={containerRef} className="overflow-hidden">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-5 sm:flex-row sm:items-end md:px-8">
        <div>
          <p className="text-xs text-[#66635E]">Parcourir par matière</p>
          <h2 className="mt-1 font-serif text-3xl text-[#111110] md:text-5xl">
            Matières
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              onClick={() => nudge(-1)}
              aria-label="Matière précédente"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C9C4BA] bg-white/70 text-[#111110] transition-colors hover:border-[#111110]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={() => nudge(1)}
              aria-label="Matière suivante"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C9C4BA] bg-white/70 text-[#111110] transition-colors hover:border-[#111110]"
            >
              <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
            </button>
          </div>
          <Link
            href="/catalogue"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111110] underline underline-offset-4"
          >
            Voir tout
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Piste infinie fluide GSAP */}
      <div
        className="mt-10 select-none"
        onMouseEnter={() => handlePause(true)}
        onMouseLeave={() => handlePause(false)}
        data-paused={paused}
      >
        <div ref={trackRef} className="flex w-max gap-5 pr-5 md:gap-6 md:pr-6">
          {duplicated.map((mat, idx) => (
            <Link
              key={`${mat.slug}-${idx}`}
              href={`/catalogue?material=${mat.slug}`}
              className="group relative block w-[72vw] shrink-0 overflow-hidden rounded-2xl bg-[#E5E2DC] sm:w-[300px] md:w-[340px]"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden">
                <img
                  src={assetPath(mat.image)}
                  alt={mat.name}
                  className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${mat.className ?? ""}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111110]/70 via-[#111110]/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-[#FAF9F6]">
                  <span className="font-serif text-3xl font-normal tracking-[-0.01em]">
                    {mat.name}
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FAF9F6]/40 bg-[#111110]/20 backdrop-blur-sm transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
