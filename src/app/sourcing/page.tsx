import { MessageCircle } from "lucide-react";
import { SourcingForm } from "@/components/SourcingForm";
import { SourcingAvailableCarousel } from "@/components/SourcingAvailableCarousel";
import { assetPath } from "@/lib/paths";
import { Reveal } from "@/components/MotionPrimitives";

const DEFAULT_WHATSAPP =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/[^0-9]/g, "") ||
  "33646371007";

const DIRECT_WA_URL = `https://wa.me/${DEFAULT_WHATSAPP}?text=${encodeURIComponent(
  "Bonjour Sahla, je cherche une pièce précise depuis l’Europe :"
)}`;

const STEPS = [
  {
    num: "01",
    title: "Votre recherche",
    desc: "Marque, modèle, matière, couleur, taille ou mesures à plat, et votre budget indicatif en MAD.",
  },
  {
    num: "02",
    title: "Pistes & étiquettes",
    desc: "Dès qu’une pièce correspond, vous recevez les photos réelles, les étiquettes et les mesures sur WhatsApp avant toute décision.",
  },
  {
    num: "03",
    title: "Réception au Maroc",
    desc: "Tarif clair en dirhams annoncé à l’avance, puis remise en main propre ou envoi dans votre ville.",
  },
];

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
          className="h-80 w-full object-cover opacity-55 md:h-[420px]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111110]/88 via-[#111110]/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-5xl px-5 pb-10 md:px-8">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#FAF9F6]/80">
            Sur demande
          </p>
          <h1 className="mt-2 max-w-2xl font-serif text-4xl text-[#FAF9F6] md:text-6xl">
            Des pièces d’Europe, trouvées pour vous
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#demande-sourcing"
              className="inline-flex items-center justify-center rounded-full bg-[#FAF9F6] px-5 py-2.5 text-xs font-medium text-[#111110] transition-opacity hover:opacity-90"
            >
              Confier une recherche
            </a>
            <a
              href={DIRECT_WA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#FAF9F6]/45 px-5 py-2.5 text-xs font-medium text-[#FAF9F6] transition-colors hover:bg-[#FAF9F6]/12"
            >
              <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.6} />
              Écrire sur WhatsApp
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-5 py-14 md:px-8 md:py-20 space-y-16">
        {/* Introduction */}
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

        {/* Déroulé clair en 3 temps */}
        <Reveal>
          <section className="grid grid-cols-1 gap-6 border-y border-[#E5E2DC] py-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((step) => (
              <div key={step.num} className="space-y-2">
                <p className="text-[11px] font-medium tracking-[0.16em] text-[#8E8A82]">
                  {step.num}
                </p>
                <h2 className="font-serif text-2xl text-[#111110]">
                  {step.title}
                </h2>
                <p className="text-sm leading-relaxed text-[#66635E]">
                  {step.desc}
                </p>
              </div>
            ))}
          </section>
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

        {/* Formulaire allégé avec idées rapides */}
        <Reveal>
          <div id="demande-sourcing" className="max-w-4xl scroll-mt-24">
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
