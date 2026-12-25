import Link from "next/link";
import { Reveal } from "@/components/MotionPrimitives";

interface BrandRow {
  label: string;
  brands: Array<{ slug: string; name: string; style: string }>;
}

const BRAND_ROWS: BrandRow[] = [
  {
    label: "Homme",
    brands: [
      { slug: "ralph-lauren", name: "Polo Ralph Lauren", style: "font-serif text-lg font-medium tracking-[0.04em]" },
      { slug: "uniqlo", name: "UNIQLO", style: "font-sans text-lg font-semibold tracking-[0.18em]" },
      { slug: "massimo-dutti", name: "Massimo Dutti", style: "font-serif text-xl font-normal tracking-[0.02em]" },
      { slug: "levis", name: "Levi’s", style: "font-sans text-xl font-bold italic tracking-[-0.03em]" },
    ],
  },
  {
    label: "Femme",
    brands: [
      { slug: "max-mara", name: "Max Mara", style: "font-serif text-xl font-medium tracking-[0.06em]" },
      { slug: "claudie-pierlot", name: "Claudie Pierlot", style: "font-serif text-lg tracking-[0.05em]" },
      { slug: "maje", name: "maje", style: "font-sans text-xl lowercase tracking-[0.26em]" },
      { slug: "ba-sh", name: "ba&sh", style: "font-serif text-xl italic tracking-[0.02em]" },
    ],
  },
  {
    label: "Sport",
    brands: [
      { slug: "nike", name: "NIKE", style: "font-sans text-xl font-bold italic tracking-[0.06em]" },
      { slug: "on", name: "On", style: "font-sans text-2xl font-semibold tracking-[-0.02em]" },
      { slug: "under-armour", name: "Under Armour", style: "font-sans text-base font-semibold uppercase tracking-[0.14em]" },
      { slug: "salomon", name: "SALOMON", style: "font-sans text-lg font-semibold tracking-[0.2em]" },
    ],
  },
];

export function BrandGrid() {
  return (
    <div className="space-y-8">
      {BRAND_ROWS.map((row, rowIndex) => (
        <div key={row.label}>
          <p className="mb-3 text-xs font-medium text-[#66635E]">{row.label}</p>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {row.brands.map((brand, i) => (
              <Reveal
                key={brand.slug}
                delay={rowIndex * 0.05 + i * 0.03}
                y={12}
              >
                <Link
                  href={`/catalogue?brand=${brand.slug}`}
                  className="flex h-24 items-center justify-center rounded-xl border border-[#E5E2DC] bg-white px-4 text-center text-[#111110] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#111110]"
                >
                  <span className={`leading-none ${brand.style}`}>
                    {brand.name}
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
