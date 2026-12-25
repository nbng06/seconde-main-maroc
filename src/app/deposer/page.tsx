import { DepositForm } from "@/components/DepositForm";

export const metadata = {
  title: "Vendre une pièce — Sahla",
  description:
    "Publiez une pièce de marque originale avec les 3 photos obligatoires : article, étiquette de marque et étiquette de composition.",
};

export default function DeposerPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:px-8 md:py-14">
      <div className="border-b border-[#DFD8CB] pb-6">
        <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#8C6D46]">
          Vendeurs Casablanca &amp; Rabat
        </p>
        <h1 className="mt-2 font-serif text-4xl text-[#1C1917] md:text-5xl">
          Déposer une pièce
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#655D54]">
          Pour préserver la confiance de la maison, seules les annonces
          accompagnées de trois photos nettes et distinctes peuvent être
          publiées.
        </p>
      </div>

      <div className="mt-8">
        <DepositForm />
      </div>
    </div>
  );
}
