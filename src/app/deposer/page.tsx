import { DepositForm } from "@/components/DepositForm";

export const metadata = {
  title: "Déposer une pièce — Sahla",
  description:
    "Publiez une pièce de marque avec trois photos : article de face, étiquette de marque et étiquette de composition.",
};

export default function DeposerPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:px-8 md:py-14">
      <div className="border-b border-[#E5E2DC] pb-6">
        <h1 className="font-serif text-4xl text-[#111110] md:text-5xl">
          Déposer une pièce
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#66635E]">
          Ajoutez trois photos nettes et distinctes puis complétez les
          informations de la pièce.
        </p>
      </div>

      <div className="mt-8">
        <DepositForm />
      </div>
    </div>
  );
}
