import { SourcingForm } from "@/components/SourcingForm";
import { assetPath } from "@/lib/paths";

export const metadata = {
  title: "Sourcing sur mesure Europe — MIZĀN",
  description:
    "Confiez-nous la recherche d’une pièce précise de marque en matière noble sur le marché européen de seconde main vérifié (dès 500 MAD).",
};

export default function SourcingPage() {
  return (
    <div>
      <section className="relative overflow-hidden border-b border-[#DFD8CB] bg-[#1C1917]">
        <img
          src={assetPath("/images/sourcing-europe.jpg")}
          alt="Table de tailleur européen"
          className="h-64 w-full object-cover opacity-55 md:h-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/80 via-[#1C1917]/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-5xl px-5 pb-10 md:px-8">
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#EFEAE0]/90">
            Service concierge · Budget minimum 500 MAD
          </p>
          <h1 className="mt-2 font-serif text-4xl text-[#F7F4EE] md:text-5xl">
            Sourcing sur mesure Europe
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-5 py-12 md:px-8 md:py-16">
        <p className="mb-8 max-w-2xl text-sm leading-relaxed text-[#655D54]">
          Décrivez la pièce, la maison, la matière noble et votre taille. Nous
          enregistrons votre demande et poursuivons immédiatement l’échange sur
          WhatsApp avec nos premières pistes vérifiées.
        </p>

        <SourcingForm />
      </div>
    </div>
  );
}
