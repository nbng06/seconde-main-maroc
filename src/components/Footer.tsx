import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";

export function Footer() {
  return (
    <footer className="border-t border-[#E5E2DC] bg-[#FAF9F6] text-[#111110]">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4 md:px-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-7 w-7 shrink-0" />
            <span className="font-sans text-sm font-semibold tracking-[0.22em]">
              MIZĀN
            </span>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#66635E]">
            Seconde main de marque au Maroc. Casablanca et Rabat d’abord, avec
            photo des étiquettes sur chaque annonce.
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-[#111110]">Explorer</p>
          <ul className="mt-3 space-y-2 text-sm text-[#66635E]">
            <li>
              <Link href="/catalogue?department=femme" className="hover:text-[#111110]">
                Femme
              </Link>
            </li>
            <li>
              <Link href="/catalogue?department=homme" className="hover:text-[#111110]">
                Homme
              </Link>
            </li>
            <li>
              <Link href="/deposer" className="hover:text-[#111110]">
                Vendre une pièce
              </Link>
            </li>
            <li>
              <Link href="/sourcing" className="hover:text-[#111110]">
                Sourcing Europe
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-medium text-[#111110]">Villes</p>
          <ul className="mt-3 space-y-2 text-sm text-[#66635E]">
            <li className="text-[#111110]">Casablanca</li>
            <li className="text-[#111110]">Rabat</li>
            <li>Marrakech · Bientôt</li>
            <li>Tanger · Bientôt</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#E5E2DC]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-5 py-5 text-xs text-[#66635E] sm:flex-row sm:items-center md:px-8">
          <span>© 2026 MIZĀN</span>
          <span>Contact direct WhatsApp</span>
        </div>
      </div>
    </footer>
  );
}
