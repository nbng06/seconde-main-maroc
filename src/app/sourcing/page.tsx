import { SourcingForm } from "@/components/SourcingForm";
import { assetPath } from "@/lib/paths";

export const metadata = {
  title: "Sourcing sur demande — Sahla",
  description:
    "Indiquez-nous la marque, la coupe et votre taille. Nous recherchons la pièce pour vous et revenons vers vous sur WhatsApp.",
};

export default function SourcingPage() {
  return (
    <div>
      <section className="relative overflow-hidden border-b border-[#E5E2DC] bg-[#111110]">
        <img
          src={assetPath("/images/sourcing-europe.jpg")}
          alt="Sourcing sur demande"
          className="h-64 w-full object-cover opacity-55 md:h-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111110]/80 via-[#111110]/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-5xl px-5 pb-10 md:px-8">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#FAF9F6]/85">
            Sur demande
          </p>
          <h1 className="mt-2 font-serif text-4xl text-[#FAF9F6] md:text-5xl">
            Sourcing sur mesure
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
