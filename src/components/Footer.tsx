import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[#E5E2DC] bg-[#FAF9F6] text-[#111110]">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4 md:px-8">
        <div className="md:col-span-2">
          <Link
            href="/"
            className="font-serif text-[28px] font-medium tracking-[-0.03em] text-[#111110]"
          >
            Sahla
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#66635E]">
            La seconde main de marque au Maroc. Achetez, vendez et trouvez des
            pièces rares sélectionnées avec soin.
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-[#111110]">Découvrir</p>
          <ul className="mt-3 space-y-2 text-sm text-[#66635E]">
            <li>
              <Link href="/catalogue" className="hover:text-[#111110]">
                Catalogue
              </Link>
            </li>
            <li>
              <Link href="/comment-ca-marche" className="hover:text-[#111110]">
                Comment ça marche
              </Link>
            </li>
            <li>
              <Link href="/sourcing" className="hover:text-[#111110]">
                Sourcing
              </Link>
            </li>
            <li>
              <Link href="/deposer" className="hover:text-[#111110]">
                Vendre une pièce
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-medium text-[#111110]">Compte &amp; Infos</p>
          <ul className="mt-3 space-y-2 text-sm text-[#66635E]">
            <li>
              <Link href="/mon-compte" className="hover:text-[#111110]">
                Mon compte
              </Link>
            </li>
            <li>
              <Link href="/favoris" className="hover:text-[#111110]">
                Favoris
              </Link>
            </li>
            <li>
              <Link href="/cgu" className="hover:text-[#111110]">
                Conditions générales
              </Link>
            </li>
            <li>
              <Link href="/confidentialite" className="hover:text-[#111110]">
                Confidentialité
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#E5E2DC]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-5 py-5 text-xs text-[#66635E] sm:flex-row sm:items-center md:px-8">
          <span>© 2027 Sahla</span>
          <span>Maroc</span>
        </div>
      </div>
    </footer>
  );
}
