"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Search, X } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { EDITORIAL_EASE } from "@/components/MotionPrimitives";

const NAV_LINKS = [
  { href: "/catalogue?department=femme", label: "Femme", match: "femme" },
  { href: "/catalogue?department=homme", label: "Homme", match: "homme" },
  { href: "/catalogue", label: "Catalogue", match: "/catalogue" },
  { href: "/sourcing", label: "Sourcing", match: "/sourcing" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    const q = query.trim();
    setOpen(false);
    router.push(q ? `/catalogue?q=${encodeURIComponent(q)}` : "/catalogue");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#E5E2DC]/80 bg-[#FAF9F6]/88 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
        {/* Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5"
          aria-label="MIZĀN — Accueil"
        >
          <BrandMark className="h-7 w-7" />
          <span className="font-sans text-sm font-semibold tracking-[0.22em] text-[#111110]">
            MIZĀN
          </span>
        </Link>

        {/* Barre de recherche façon Vinted (desktop) */}
        <form
          onSubmit={handleSearch}
          className="hidden flex-1 max-w-md items-center gap-2 rounded-full border border-[#E5E2DC] bg-[#F2F0EB]/80 px-3.5 py-1.5 transition-colors focus-within:border-[#111110] focus-within:bg-white md:flex"
        >
          <Search className="h-3.5 w-3.5 shrink-0 text-[#66635E]" strokeWidth={1.75} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une marque, une matière, une pièce…"
            className="w-full bg-transparent text-xs text-[#111110] placeholder:text-[#66635E] focus:outline-none"
          />
        </form>

        {/* Liens */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Navigation principale">
          {NAV_LINKS.map((link) => {
            const active =
              link.match === "/catalogue"
                ? pathname === "/catalogue"
                : link.match === "/sourcing"
                  ? pathname.startsWith("/sourcing")
                  : false;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[13px] transition-colors ${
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

        {/* CTA Vendre + menu mobile */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/deposer"
            className="hidden rounded-full bg-[#111110] px-4 py-2 text-xs font-medium text-[#FAF9F6] transition-transform hover:-translate-y-0.5 sm:inline-flex"
          >
            Vendre
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E2DC] text-[#111110] lg:hidden"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          >
            {open ? <X className="h-4 w-4" strokeWidth={1.6} /> : <Menu className="h-4 w-4" strokeWidth={1.6} />}
          </button>
        </div>
      </div>

      {/* Menu mobile animé */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            className="overflow-hidden border-t border-[#E5E2DC] bg-[#FAF9F6] lg:hidden"
          >
            <div className="space-y-4 px-5 py-5">
              <form
                onSubmit={handleSearch}
                className="flex items-center gap-2 rounded-full border border-[#C9C4BA] bg-white px-3.5 py-2"
              >
                <Search className="h-4 w-4 shrink-0 text-[#66635E]" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Marque, cachemire, lin, blazer…"
                  className="w-full bg-transparent text-sm text-[#111110] placeholder:text-[#66635E] focus:outline-none"
                />
              </form>
              <nav className="flex flex-col gap-3 text-sm" aria-label="Navigation mobile">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="py-1 text-[#111110]"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/deposer"
                  onClick={() => setOpen(false)}
                  className="mt-2 inline-flex w-full items-center justify-center rounded-full bg-[#111110] py-3 text-xs font-medium text-[#FAF9F6]"
                >
                  Vendre une pièce
                </Link>
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
