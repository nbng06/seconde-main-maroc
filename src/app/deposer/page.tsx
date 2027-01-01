import { DeposerGate } from "@/components/DeposerGate";

export const metadata = {
  title: "Déposer une pièce — Sahla",
  description:
    "Publiez une pièce de marque avec trois photos : article de face, étiquette de marque et étiquette de composition.",
};

export default function DeposerPage() {
  return <DeposerGate />;
}
