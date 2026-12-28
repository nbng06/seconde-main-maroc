import { SourcingForm } from "@/components/SourcingForm";
import { SourcingAvailableCarousel } from "@/components/SourcingAvailableCarousel";
import { assetPath } from "@/lib/paths";
import { Reveal } from "@/components/MotionPrimitives";

export const metadata = {
  title: "Sourcing sur demande — Sahla",
  description:
    "Nous recherchons pour vous des pièces rares et difficiles à trouver depuis l’Europe, selon vos critères précis.",
};

export default function SourcingPage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#E5E2DC] bg-[#111110]">
        <img
          src={assetPath("/images/sourcing-europe.jpg")}
          alt="Sourcing sur demande depuis l'Europe"
          className="h-72 w-full object-cover opacity-55 md:h-96"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111110]/85 via-[#111110]/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-5xl px-5 pb-10 md:px-8">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#FAF9F6]/80">
            Sur demande
          </p>
          <h1 className="mt-2 font-serif text-4xl text-[#FAF9F6] md:text-6xl">
            Des pièces d’Europe, trouvées pour vous
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-5 py-14 md:px-8 md:py-20 space-y-16">
        {/* Explication humaine */}
        <Reveal>
          <div className="max-w-3xl space-y-4 text-sm leading-relaxed text-[#66635E] md:text-base">
            <p className="font-medium text-[#111110]">
              Certains modèles sont introuvables en magasin ici, ou affichés à
              des prix hors de portée.
            </p>
            <p>
              Depuis l’Europe, nous avons accès à un large choix de pièces
              rares et bien conservées à des tarifs nettement plus accessibles.
              Si vous savez exactement ce que vous voulez, nous lançons la
              recherche avec vos critères précis et nous revenons vers vous sur
              WhatsApp dès qu’une piste correspond vraiment.
            </p>
          </div>
        </Reveal>

        {/* Sélection déjà sourcée & disponible */}
        <Reveal>
          <SourcingAvailableCarousel />
        </Reveal>

        {/* Exemple concret */}
        <Reveal>
          <div className="max-w-4xl rounded-2xl border border-[#E5E2DC] bg-[#F2F0EB]/70 p-6 md:p-8">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#66635E]">
              Exemple de demande précise
            </p>
            <blockquote className="mt-3 font-serif text-xl italic leading-relaxed text-[#111110] md:text-2xl">
              « Bonjour, je cherche une chemise Polo Ralph Lauren en coton
              Oxford, coupe Custom Fit, couleur blanche avec le poney
              multicolore en taille M. J’ai un budget autour de 550 MAD. »
            </blockquote>
            <p className="mt-4 text-xs leading-relaxed text-[#66635E]">
              Pensez à préciser un maximum de détails : coupe, couleur, matière,
              taille habituelle, pointure exacte ou mesures à plat (épaules,
              poitrine, longueur) si vous les avez.
            </p>
          </div>
        </Reveal>

        {/* Formulaire allégé */}
        <Reveal>
          <div className="max-w-4xl">
            <h2 className="mb-4 font-serif text-3xl text-[#111110]">
              Prêt à nous confier une envie ?
            </h2>
            <SourcingForm />
          </div>
        </Reveal>
      </div>
    </div>
  );
}
