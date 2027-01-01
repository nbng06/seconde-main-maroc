import Link from "next/link";
import { assetPath } from "@/lib/paths";
import { Reveal } from "@/components/MotionPrimitives";

interface BrandLogo {
  slug: string;
  name: string;
  logo: string;
  sizeClass: string;
}

interface BrandRow {
  label: string;
  brands: BrandLogo[];
}

const BRAND_ROWS: BrandRow[] = [
  {
    label: "Homme",
    brands: [
      { slug: "ralph-lauren", name: "Polo Ralph Lauren", logo: "/brands/ralph-lauren.png", sizeClass: "max-h-5 max-w-[145px]" },
      { slug: "hugo-boss", name: "Hugo Boss", logo: "/brands/hugo-boss.png", sizeClass: "max-h-6 max-w-[120px]" },
      { slug: "uniqlo", name: "Uniqlo", logo: "/brands/uniqlo.png", sizeClass: "max-h-11 max-w-[44px]" },
      { slug: "levis", name: "Levi’s", logo: "/brands/levis.png", sizeClass: "max-h-10 max-w-[100px]" },
    ],
  },
  {
    label: "Femme",
    brands: [
      { slug: "max-mara", name: "Max Mara", logo: "/brands/max-mara.png", sizeClass: "max-h-6 max-w-[130px]" },
      { slug: "gerard-darel", name: "Gérard Darel", logo: "/brands/gerard-darel.png", sizeClass: "max-h-4 max-w-[145px]" },
      { slug: "maje", name: "Maje", logo: "/brands/maje.png", sizeClass: "max-h-9 max-w-[100px]" },
      { slug: "zara", name: "Zara", logo: "/brands/zara.png", sizeClass: "max-h-9 max-w-[95px]" },
    ],
  },
  {
    label: "Sport",
    brands: [
      { slug: "nike", name: "Nike", logo: "/brands/nike.png", sizeClass: "max-h-8 max-w-[85px]" },
      { slug: "on", name: "On", logo: "/brands/on.png", sizeClass: "max-h-10 max-w-[48px]" },
      { slug: "under-armour", name: "Under Armour", logo: "/brands/under-armour.png", sizeClass: "max-h-10 max-w-[82px]" },
      { slug: "new-balance", name: "New Balance", logo: "/brands/new-balance.png", sizeClass: "max-h-10 max-w-[88px]" },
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
                delay={rowIndex * 0.04 + i * 0.03}
                y={12}
              >
                <Link
                  href={`/catalogue?brand=${brand.slug}`}
                  aria-label={brand.name}
                  className="flex h-24 items-center justify-center overflow-hidden rounded-xl border border-[#E5E2DC] bg-white px-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#111110] sm:px-5"
                >
                  <img
                    src={assetPath(brand.logo)}
                    alt={brand.name}
                    loading="lazy"
                    decoding="async"
                    className={`w-auto max-w-full object-contain opacity-90 transition-opacity hover:opacity-100 ${brand.sizeClass}`}
                  />
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
