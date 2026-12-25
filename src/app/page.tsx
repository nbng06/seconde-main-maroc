import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DEMO_LISTINGS } from "@/data/demo-listings";
import { assetPath } from "@/lib/paths";
import { HeroShowcase } from "@/components/HeroShowcase";
import { ListingCard } from "@/components/ListingCard";
import { MaterialCarousel } from "@/components/MaterialCarousel";
import { BrandGrid } from "@/components/BrandGrid";
import { Reveal } from "@/components/MotionPrimitives";

export default function HomePage() {
  const currentListings = DEMO_LISTINGS.slice(0, 8);

  return (
    <div>
      {/* 1. Hero plein écran (100svh) */}
      <HeroShowcase />

      {/* 2. En ce moment : 2 lignes × 4 colonnes */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs text-[#66635E]">Sélection actuelle</p>
              <h2 className="mt-1 font-serif text-3xl text-[#111110] md:text-4xl">
                En ce moment
              </h2>
            </div>
            <Link
              href="/catalogue"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111110] underline underline-offset-4"
            >
              Voir tout le catalogue
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
          {currentListings.map((item) => (
            <ListingCard key={item.id} listing={item} />
          ))}
        </div>
      </section>

      {/* 3. Carrousel horizontal animé des matières (GSAP) */}
      <section className="border-y border-[#E5E2DC] bg-[#F2F0EB]/60 py-16 md:py-24">
        <MaterialCarousel />
      </section>

      {/* 4. Parcourir par marque (Homme / Femme / Sport) */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <Reveal>
          <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs text-[#66635E]">Parcourir par marque</p>
              <h2 className="mt-1 font-serif text-3xl text-[#111110] md:text-4xl">
                Les maisons recherchées
              </h2>
            </div>
            <Link
              href="/catalogue"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111110] underline underline-offset-4"
            >
              Toutes les marques
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Reveal>

        <BrandGrid />
      </section>

      {/* 5. Sourcing sur demande (accès Europe aux pièces rares) */}
      <section className="mx-auto max-w-7xl px-5 pb-16 md:px-8 md:pb-24">
        <Reveal>
          <div className="grid overflow-hidden rounded-2xl border border-[#E5E2DC] bg-white lg:grid-cols-2">
            <div className="relative min-h-[260px] lg:min-h-[400px]">
              <img
                src={assetPath("/images/sourcing-europe.jpg")}
                alt="Recherche de pièces rares depuis l'Europe"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-col justify-center p-8 md:p-14">
              <p className="text-xs text-[#66635E]">Sur demande</p>
              <h2 className="mt-2 font-serif text-3xl text-[#111110] md:text-4xl">
                Nous cherchons en Europe ce qui est rare ici
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#66635E]">
                Vous avez déjà un modèle précis en tête ? Coupe, couleur,
                matière, taille ou pointure : plus votre demande est détaillée,
                plus nous pouvons cibler les bonnes pièces en Europe à des prix
                bien inférieurs à la boutique, et revenir vers vous sur WhatsApp.
              </p>
              <div className="mt-7">
                <Link href="/sourcing" className="btn-primary">
                  Découvrir le service
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 6. CTA final avant le footer */}
      <section className="bg-[#111110] text-[#FAF9F6]">
        <div className="mx-auto max-w-4xl px-5 py-20 text-center md:px-8 md:py-28">
          <Reveal>
            <h2 className="font-serif text-4xl font-normal leading-tight md:text-5xl">
              Une belle pièce dort dans votre placard ?
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#FAF9F6]/75 md:text-[15px]">
              Mettez-la en vente en quelques minutes et donnez-lui une seconde
              vie auprès d’un acheteur près de chez vous.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/deposer"
                className="inline-flex items-center gap-2 rounded-full bg-[#FAF9F6] px-7 py-3.5 text-xs font-medium text-[#111110] transition-transform hover:-translate-y-0.5"
              >
                Commencer à vendre
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/catalogue"
                className="inline-flex items-center gap-2 rounded-full border border-[#FAF9F6]/35 px-7 py-3.5 text-xs font-medium text-[#FAF9F6] transition-colors hover:border-[#FAF9F6]"
              >
                Parcourir le catalogue
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
