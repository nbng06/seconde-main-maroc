import { Suspense } from "react";
import { CatalogBrowser } from "@/components/CatalogBrowser";

export const metadata = {
  title: "Catalogue — MIZĀN",
  description:
    "Explorez nos pièces de marque authentiques en cachemire, laine vierge, coton Oxford, lin, soie et cuir à Casablanca et Rabat.",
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
