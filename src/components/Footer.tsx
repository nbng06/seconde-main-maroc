import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";

export function Footer() {
  return (
    <footer className="border-t border-[#DFD8CB] bg-[#EFEAE0] text-[#1C1917]">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4 md:px-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <BrandMark className="h-8 w-8 shrink-0" />
            <p className="font-serif text-2xl tracking-[0.22em]">MIZĀN</p>
          </div>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#655D54]">
            La mesure juste entre authenticité, matières nobles et élégance
            durable. Seconde main de marque sélectionnée à Casablanca et Rabat —
            chaque annonce exige trois photos preuves dont les étiquettes de
            marque et de composition.
          </p>
        </div>

        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#655D54]">
            Navigation
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/catalogue?department=homme" className="hover:text-[#8C6D46]">
                Homme
              </Link>
            </li>
            <li>
              <Link href="/catalogue?department=femme" className="hover:text-[#8C6D46]">
                Femme
              </Link>
            </li>
            <li>
              <Link href="/deposer" className="hover:text-[#8C6D46]">
                Déposer une pièce
              </Link>
            </li>
            <li>
              <Link href="/sourcing" className="hover:text-[#8C6D46]">
                Sourcing sur mesure Europe
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#655D54]">
            Ouverture villes
          </p>
          <ul className="mt-4 space-y-2 text-sm text-[#655D54]">
            <li className="text-[#1C1917]">Casablanca — Ouvert</li>
            <li className="text-[#1C1917]">Rabat — Ouvert</li>
            <li>Marrakech — Bientôt</li>
            <li>Tanger — Bientôt</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#DFD8CB]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-5 py-5 text-[11px] uppercase tracking-[0.14em] text-[#655D54] sm:flex-row sm:items-center md:px-8">
          <span>© 2026 MIZĀN Maroc — Matières nobles uniquement</span>
          <span>Zéro publicité · Transaction directe WhatsApp</span>
        </div>
      </div>
    </footer>
  );
}
