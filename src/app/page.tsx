import Link from "next/link";
import { ArrowRight, ShieldCheck, Layers, MessageCircle } from "lucide-react";
import { DEMO_LISTINGS } from "@/data/demo-listings";
import { ListingCard } from "@/components/ListingCard";
import { assetPath } from "@/lib/paths";

const TEXTURE_CARDS = [
  {
    slug: "cachemire",
    name: "Cachemire",
    note: "2 fils, peigné, double-face",
    image: "/images/texture-cachemire.jpg",
  },
  {
    slug: "coton",
    name: "Coton Oxford",
    note: "Tissage serré, nacre naturelle",
    image: "/images/texture-oxford.jpg",
  },
  {
    slug: "laine",
    name: "Laine vierge",
    note: "Flanelle, laine froide, mérinos",
    image: "/images/texture-laine.jpg",
  },
  {
    slug: "lin",
    name: "Lin naturel",
    note: "Fibre longue, idéal climat marocain",
    image: "/images/texture-lin.jpg",
  },
  {
    slug: "soie",
    name: "Soie",
    note: "Twill, crêpe, roulotté main",
    image: "/images/texture-soie.jpg",
  },
  {
    slug: "cuir",
    name: "Cuir pleine fleur",
    note: "Box-calf, daim, cousu Goodyear",
    image: "/images/texture-cuir.jpg",
  },
];

export default function HomePage() {
  const featuredListings = DEMO_LISTINGS.slice(0, 4);

  return (
    <div>
      {/* Hero Éditorial */}
      <section className="relative border-b border-[#DFD8CB]">
        <div className="relative min-h-[72vh] w-full overflow-hidden bg-[#1C1917] md:min-h-[82vh]">
          <img
            src={assetPath("/images/hero-editorial.jpg")}
            alt="Manteau en cachemire camel, chemise en coton Oxford et mocassins en cuir à Casablanca"
            className="h-full w-full object-cover object-center opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/80 via-[#1C1917]/25 to-transparent" />

          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-5 pb-12 md:px-8 md:pb-20">
            <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#EFEAE0]/90">
              Casablanca &amp; Rabat · Seconde main authentique
            </p>
            <h1 className="mt-4 max-w-3xl font-serif text-4xl font-normal leading-[1.08] text-[#F7F4EE] sm:text-5xl md:text-6xl">
              Les matières nobles,
              <br />
              <span className="italic">vérifiées par la preuve.</span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#EFEAE0]/90 md:text-base">
              Une maison dédiée au prêt-à-porter de marque en cachemire, laine
              vierge, coton Oxford, lin, soie et cuir. Chaque annonce exige la
              photo de l’étiquette de marque et de composition.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/catalogue"
                className="inline-flex items-center gap-2 bg-[#F7F4EE] px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#1C1917] transition-colors hover:bg-[#EFEAE0]"
              >
                Explorer le catalogue
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
              </Link>
              <Link
                href="/deposer"
                className="inline-flex items-center gap-2 border border-[#F7F4EE]/75 px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#F7F4EE] transition-colors hover:bg-[#F7F4EE]/10"
              >
                Déposer une pièce
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trois engagements sobres */}
      <section className="border-b border-[#DFD8CB] bg-[#FCFAF6]">
        <div className="mx-auto grid max-w-7xl divide-y divide-[#DFD8CB] md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className="px-5 py-9 md:px-8">
            <ShieldCheck className="h-5 w-5 text-[#8C6D46]" strokeWidth={1.4} />
            <h2 className="mt-4 font-serif text-2xl text-[#1C1917]">
              Trois photos preuves
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#655D54]">
              Face de la pièce, étiquette de marque &amp; taille, et étiquette de
              composition sont obligatoires avant toute mise en ligne.
            </p>
          </div>
          <div className="px-5 py-9 md:px-8">
            <Layers className="h-5 w-5 text-[#8C6D46]" strokeWidth={1.4} />
            <h2 className="mt-4 font-serif text-2xl text-[#1C1917]">
              Matières d’exception
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#655D54]">
              Loro Piana, Boggi Milano, Brooks Brothers, Éric Bompard, Sézane,
              J.M. Weston. Sélection resserrée loin de la fast-fashion.
            </p>
          </div>
          <div className="px-5 py-9 md:px-8">
            <MessageCircle className="h-5 w-5 text-[#8C6D46]" strokeWidth={1.4} />
            <h2 className="mt-4 font-serif text-2xl text-[#1C1917]">
              Échange direct WhatsApp
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#655D54]">
              Ouverture maîtrisée à Casablanca et Rabat pour privilégier la
              confiance et la remise en main propre entre particuliers.
            </p>
          </div>
        </div>
      </section>

      {/* Sélection du moment */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-[#DFD8CB] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#8C6D46]">
              Sélection de la semaine
            </p>
            <h2 className="mt-2 font-serif text-3xl text-[#1C1917] md:text-4xl">
              Pièces récemment vérifiées
            </h2>
          </div>
          <Link
            href="/catalogue"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#1C1917] underline underline-offset-8 decoration-[#C6BCAA] hover:decoration-[#1C1917]"
          >
            Voir les {DEMO_LISTINGS.length} pièces
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {featuredListings.map((item) => (
            <ListingCard key={item.id} listing={item} />
          ))}
        </div>
      </section>

      {/* Matières nobles : textures éditoriales */}
      <section className="border-y border-[#DFD8CB] bg-[#EFEAE0]">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
          <div className="max-w-xl">
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#8C6D46]">
              Le vocabulaire textile
            </p>
            <h2 className="mt-2 font-serif text-3xl text-[#1C1917] md:text-4xl">
              Filtrer d’abord par la matière
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#655D54]">
              La valeur d’un vêtement réside avant tout dans sa fibre et son
              tissage. Explorez notre vestiaire par matière noble.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {TEXTURE_CARDS.map((mat) => (
              <Link
                key={mat.slug}
                href={`/catalogue?material=${mat.slug}`}
                className="group flex flex-col"
              >
                <div className="aspect-square overflow-hidden border border-[#C6BCAA] bg-[#FCFAF6]">
                  <img
                    src={assetPath(mat.image)}
                    alt={`Texture ${mat.name}`}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <p className="mt-3 font-serif text-lg text-[#1C1917]">
                  {mat.name}
                </p>
                <p className="text-[11px] leading-snug text-[#655D54]">
                  {mat.note}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Bannière Sourcing Europe */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <div className="grid overflow-hidden border border-[#DFD8CB] bg-[#FCFAF6] lg:grid-cols-2">
          <div className="relative min-h-[280px] lg:min-h-[420px]">
            <img
              src={assetPath("/images/sourcing-europe.jpg")}
              alt="Atelier tailleur européen — service de sourcing sur mesure"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center p-8 md:p-14">
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#8C6D46]">
              Service sur mesure
            </p>
            <h2 className="mt-3 font-serif text-3xl text-[#1C1917] md:text-4xl">
              Sourcing sur mesure Europe
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#655D54]">
              Vous recherchez un manteau Max Mara camel, un blazer Boggi Milano
              en taille 50 ou une chemise Brooks Brothers Oxford précise ? Nous
              sourçons votre pièce directement sur le marché européen de seconde
              main vérifié, dès 500 MAD.
            </p>
            <div className="mt-8">
              <Link href="/sourcing" className="btn-primary">
                Soumettre une recherche
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
