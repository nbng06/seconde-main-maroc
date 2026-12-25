"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

const NAV_LINKS = [
  { href: "/catalogue", label: "Catalogue" },
  { href: "/sourcing", label: "Sourcing Europe" },
  { href: "/deposer", label: "Déposer une pièce" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#DFD8CB] bg-[#F7F4EE]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 leading-none"
          aria-label="MIZĀN — Accueil"
        >
          <BrandMark className="h-8 w-8 shrink-0" />
          <div className="flex flex-col">
            <span className="font-serif text-2xl font-medium tracking-[0.22em] text-[#1C1917]">
              MIZĀN
            </span>
            <span className="mt-1 text-[9px] uppercase tracking-[0.24em] text-[#655D54]">
              Casablanca · Rabat
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Navigation principale">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[11px] uppercase tracking-[0.18em] transition-colors ${
                  active
                    ? "text-[#1C1917] underline underline-offset-8 decoration-[#8C6D46]"
                    : "text-[#655D54] hover:text-[#1C1917]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center justify-center p-2 text-[#1C1917] md:hidden"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        >
          {open ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[#DFD8CB] bg-[#FCFAF6] px-5 py-5 md:hidden">
          <nav className="flex flex-col gap-4" aria-label="Navigation mobile">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="text-xs uppercase tracking-[0.18em] text-[#1C1917]"
            >
              Accueil
            </Link>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="text-xs uppercase tracking-[0.18em] text-[#1C1917]"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
