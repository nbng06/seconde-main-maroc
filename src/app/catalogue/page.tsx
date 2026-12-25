import { Suspense } from "react";
import { CatalogBrowser } from "@/components/CatalogBrowser";

export const metadata = {
  title: "Catalogue — Sahla",
  description:
    "Explorez les pièces de marque originales en cachemire, coton, cuir, daim, flanelle, laine et lin à Casablanca et Rabat.",
};

export default function CataloguePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-5 py-16 text-sm text-[#655D54] md:px-8">
          Chargement du catalogue…
        </div>
      }
    >
      <CatalogBrowser />
    </Suspense>
  );
}
