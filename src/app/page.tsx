import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DEMO_LISTINGS } from "@/data/demo-listings";
import { assetPath } from "@/lib/paths";
import { HeroShowcase } from "@/components/HeroShowcase";
import { LookRail } from "@/components/LookRail";
import { Reveal } from "@/components/MotionPrimitives";

const MATERIALS = [
  { slug: "cachemire", name: "Cachemire", image: "/images/texture-cachemire.jpg" },
  { slug: "laine", name: "Laine", image: "/images/texture-laine.jpg" },
  { slug: "coton", name: "Coton", image: "/images/texture-oxford.jpg" },
  { slug: "lin", name: "Lin", image: "/images/texture-lin.jpg" },
  { slug: "soie", name: "Soie", image: "/images/texture-soie.jpg" },
  { slug: "cuir", name: "Cuir", image: "/images/texture-cuir.jpg" },
];

export default function HomePage() {
  return (
    <div>
      <HeroShowcase />

      {/* Rail horizontal fluide */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <Reveal>
          <LookRail listings={DEMO_LISTINGS} />
        </Reveal>
      </section>

      {/* Matières en accès direct */}
      <section className="border-y border-[#E5E2DC] bg-[#F2F0EB]/60">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs text-[#66635E]">Parcourir par matière</p>
                <h2 className="mt-1 font-serif text-3xl text-[#111110] md:text-4xl">
                  Six fibres essentielles
                </h2>
              </div>
              <Link
                href="/catalogue"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111110] underline underline-offset-4"
              >
                Tout le catalogue
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {MATERIALS.map((mat, i) => (
              <Reveal key={mat.slug} delay={i * 0.05} y={18}>
                <Link
                  href={`/catalogue?material=${mat.slug}`}
                  className="group block"
                >
                  <div className="aspect-square overflow-hidden rounded-xl bg-[#E5E2DC]">
                    <img
                      src={assetPath(mat.image)}
                      alt={mat.name}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-2.5 text-sm font-medium text-[#111110]">
                    {mat.name}
                  </p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Trois règles simples, sans jargon */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <Reveal>
          <div className="grid gap-10 md:grid-cols-3">
            <div>
              <p className="text-xs text-[#66635E]">01</p>
              <h3 className="mt-2 font-serif text-2xl text-[#111110]">
                3 photos obligatoires
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#66635E]">
                La pièce de face, l’étiquette de marque et l’étiquette de
                composition. Pas de mauvaise surprise à la réception.
              </p>
            </div>
            <div>
              <p className="text-xs text-[#66635E]">02</p>
              <h3 className="mt-2 font-serif text-2xl text-[#111110]">
                Casablanca &amp; Rabat
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#66635E]">
                On démarre sur deux villes pour pouvoir vérifier et échanger
                facilement en main propre.
              </p>
            </div>
            <div>
              <p className="text-xs text-[#66635E]">03</p>
              <h3 className="mt-2 font-serif text-2xl text-[#111110]">
                Direct sur WhatsApp
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#66635E]">
                Une pièce vous plaît ? Vous écrivez au vendeur en un clic, le
                message est déjà pré-rempli.
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Teaser Sourcing Europe (sobre) */}
      <section className="mx-auto max-w-7xl px-5 pb-20 md:px-8 md:pb-28">
        <Reveal>
          <div className="grid overflow-hidden rounded-2xl border border-[#E5E2DC] bg-white lg:grid-cols-2">
            <div className="relative min-h-[260px] lg:min-h-[380px]">
              <img
                src={assetPath("/images/sourcing-europe.jpg")}
                alt="Sourcing sur mesure Europe"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-col justify-center p-8 md:p-14">
              <p className="text-xs text-[#66635E]">Sur demande · Dès 500 MAD</p>
              <h2 className="mt-2 font-serif text-3xl text-[#111110] md:text-4xl">
                Vous cherchez une pièce précise ?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#66635E]">
                Dites-nous la marque, la taille et la matière. On cherche pour
                vous sur le marché européen de seconde main et on vous répond
                sur WhatsApp.
              </p>
              <div className="mt-7">
                <Link href="/sourcing" className="btn-primary">
                  Faire une demande
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
