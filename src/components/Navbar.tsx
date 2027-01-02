"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Heart, LogOut, Menu, Search, X } from "lucide-react";
import { useFavorites } from "@/lib/favorites";
import { useAuth } from "@/lib/use-auth";
import { EDITORIAL_EASE } from "@/components/MotionPrimitives";

const NAV_LINKS = [
  { href: "/catalogue", label: "Catalogue" },
  { href: "/sourcing", label: "Sourcing" },
  { href: "/comment-ca-marche", label: "Comment ça marche" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { count: favCount } = useFavorites();
  const { user, firstName, unreadNotifications, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const initial = firstName ? firstName.charAt(0).toUpperCase() : "S";

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    const q = query.trim();
    setOpen(false);
    router.push(q ? `/catalogue?q=${encodeURIComponent(q)}` : "/catalogue");
  }

  async function handleSignOut() {
    setOpen(false);
    await signOut();
    router.push("/");
  }

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[#E5E2DC]/85 bg-[#FAF9F6]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
          {/* Logo texte épuré */}
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="shrink-0 font-serif text-[26px] font-medium tracking-[-0.03em] text-[#111110]"
            aria-label="Sahla — Accueil"
          >
            Sahla
          </Link>

          {/* Barre de recherche desktop */}
          <form
            onSubmit={handleSearch}
            className="hidden flex-1 max-w-sm items-center gap-2 rounded-full border border-[#E5E2DC] bg-[#F2F0EB]/80 px-3.5 py-1.5 transition-colors focus-within:border-[#111110] focus-within:bg-white md:flex"
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-[#66635E]" strokeWidth={1.75} />
            <input
              type="search"
              aria-label="Rechercher une marque ou une matière"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher une marque, une matière…"
              className="w-full bg-transparent text-xs text-[#111110] placeholder:text-[#66635E] focus:outline-none"
            />
          </form>

          {/* Liens desktop */}
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Navigation principale">
            {NAV_LINKS.map((link) => {
              const active = pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`whitespace-nowrap text-[13px] transition-colors ${
                    active
                      ? "font-medium text-[#111110]"
                      : "text-[#66635E] hover:text-[#111110]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions droite : Notifications + Favoris + Prénom (ou Connexion / Inscription) + Vendre */}
          <div className="flex items-center gap-2">
            {user && (
              <Link
                href="/mon-compte#notifications"
                onClick={() => setOpen(false)}
                aria-label={
                  unreadNotifications > 0
                    ? `Notifications (${unreadNotifications} non lue${unreadNotifications > 1 ? "s" : ""})`
                    : "Notifications"
                }
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E2DC] bg-white text-[#111110] transition-colors hover:border-[#111110]"
              >
                <Bell className="h-4 w-4" strokeWidth={1.6} />
                {unreadNotifications > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#DC2626] px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-[#FAF9F6]">
                    {unreadNotifications > 9 ? "9+" : unreadNotifications}
                  </span>
                )}
              </Link>
            )}

            <Link
              href="/favoris"
              onClick={() => setOpen(false)}
              aria-label="Favoris"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E2DC] bg-white text-[#111110] transition-colors hover:border-[#111110]"
            >
              <Heart className="h-4 w-4" strokeWidth={1.6} />
              {user && favCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#111110] px-1 text-[9px] font-medium text-[#FAF9F6]">
                  {favCount}
                </span>
              )}
            </Link>

            {user ? (
              <Link
                href="/mon-compte"
                className="hidden items-center gap-2 whitespace-nowrap rounded-full border border-[#E5E2DC] bg-white py-1 pl-1.5 pr-3.5 text-xs font-medium text-[#111110] transition-colors hover:border-[#111110] sm:inline-flex"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#111110] text-[10px] font-semibold text-[#FAF9F6]">
                  {initial}
                </span>
                <span className="max-w-[120px] truncate">{firstName}</span>
              </Link>
            ) : (
              <Link
                href="/connexion"
                className="hidden whitespace-nowrap rounded-full border border-[#E5E2DC] bg-white px-3.5 py-2 text-xs font-medium text-[#111110] transition-colors hover:border-[#111110] sm:inline-flex"
              >
                Connexion / Inscription
              </Link>
            )}

            <Link
              href="/deposer"
              className="hidden whitespace-nowrap rounded-full bg-[#111110] px-4 py-2 text-xs font-medium text-[#FAF9F6] transition-transform hover:-translate-y-0.5 sm:inline-flex"
            >
              Vendre
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E2DC] bg-white text-[#111110] transition-colors hover:border-[#111110] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111110]/20 lg:hidden"
              aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={open}
            >
              {open ? <X className="h-4 w-4" strokeWidth={1.6} /> : <Menu className="h-4 w-4" strokeWidth={1.6} />}
              {!open && user && unreadNotifications > 0 && (
                <span className="absolute right-0.5 top-0.5 h-2.5 w-2.5 rounded-full bg-[#DC2626] ring-2 ring-[#FAF9F6]" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Menu mobile plein écran avec respiration verticale */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            data-lenis-prevent
            className="fixed inset-x-0 bottom-0 top-16 z-40 flex h-[calc(100dvh-4rem)] flex-col overflow-y-auto overscroll-contain bg-[#FAF9F6] px-6 py-7 lg:hidden"
          >
            {/* Zone haute : Recherche */}
            <form
              onSubmit={handleSearch}
              className="flex shrink-0 items-center gap-2.5 rounded-full border border-[#C9C4BA] bg-white px-4 py-3 focus-within:border-[#111110]"
            >
              <Search className="h-4 w-4 shrink-0 text-[#66635E]" strokeWidth={1.7} />
              <input
                type="search"
                aria-label="Rechercher une marque ou une matière"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Marque, cachemire, lin, Levi's…"
                className="w-full bg-transparent text-sm text-[#111110] placeholder:text-[#66635E] focus:outline-none"
              />
            </form>

            {/* Zone centrale : Navigation principale */}
            <nav
              className="mt-8 flex flex-col divide-y divide-[#E5E2DC]/75"
              aria-label="Navigation mobile"
            >
              {NAV_LINKS.map((link) => {
                const active = pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={`py-3.5 text-[17px] tracking-[-0.01em] transition-colors ${
                      active
                        ? "font-medium text-[#111110]"
                        : "font-normal text-[#4F4C47] hover:text-[#111110]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Espace négatif maîtrisé */}
            <div className="flex-1 min-h-10" />

            {/* Zone basse : Compte & Actions */}
            <div className="shrink-0 space-y-4 border-t border-[#E5E2DC] pt-6">
              {user ? (
                <>
                  <Link
                    href="/mon-compte#notifications"
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between rounded-2xl border border-[#E5E2DC] bg-white px-4 py-3.5 text-sm font-medium text-[#111110]"
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111110] text-xs font-semibold text-[#FAF9F6]">
                        {initial}
                      </span>
                      <span className="flex flex-col leading-tight">
                        <span>{firstName}</span>
                        <span className="text-[11px] font-normal text-[#66635E]">
                          Mon compte
                        </span>
                      </span>
                    </span>
                    {unreadNotifications > 0 && (
                      <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#DC2626] px-1.5 text-[11px] font-semibold text-white">
                        {unreadNotifications > 9 ? "9+" : unreadNotifications}
                      </span>
                    )}
                  </Link>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-[#C9C4BA] bg-white py-3 text-xs font-medium text-[#111110]"
                    >
                      <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
                      Déconnexion
                    </button>
                    <Link
                      href="/deposer"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center justify-center rounded-full bg-[#111110] py-3 text-xs font-medium text-[#FAF9F6]"
                    >
                      Vendre
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <Link
                    href="/mon-compte"
                    onClick={() => setOpen(false)}
                    className="block py-1 text-sm text-[#66635E] hover:text-[#111110]"
                  >
                    Mon compte
                  </Link>
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      href="/connexion"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center justify-center rounded-full border border-[#C9C4BA] bg-white py-3 text-xs font-medium text-[#111110]"
                    >
                      Connexion
                    </Link>
                    <Link
                      href="/deposer"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center justify-center rounded-full bg-[#111110] py-3 text-xs font-medium text-[#FAF9F6]"
                    >
                      Vendre
                    </Link>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
