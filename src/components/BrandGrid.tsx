import Link from "next/link";
import { Reveal } from "@/components/MotionPrimitives";

interface BrandTile {
  slug: string;
  name: string;
  style: string;
  subtitle?: string;
}

const PRIZED_BRANDS: BrandTile[] = [
  {
    slug: "ralph-lauren",
    name: "POLO RALPH LAUREN",
    style: "font-serif tracking-[0.14em] text-[15px] font-medium",
    subtitle: "Maille & Oxford",
  },
  {
    slug: "levis",
    name: "LEVI’S",
    style: "font-sans font-bold tracking-[-0.04em] text-xl italic",
    subtitle: "Denim brut",
  },
  {
    slug: "burberry",
    name: "BURBERRY",
    style: "font-sans font-medium tracking-[0.26em] text-[14px]",
    subtitle: "Trench & laine",
  },
  {
    slug: "lacoste",
    name: "LACOSTE",
    style: "font-sans font-semibold tracking-[0.18em] text-[15px]",
    subtitle: "Piqué coton",
  },
  {
    slug: "boggi-milano",
    name: "BOGGI",
    style: "font-serif tracking-[0.28em] text-lg font-medium",
    subtitle: "Milano",
  },
  {
    slug: "barbour",
    name: "Barbour",
    style: "font-serif italic text-[26px] font-medium tracking-[-0.01em]",
    subtitle: "Coton huilé",
  },
  {
    slug: "hugo-boss",
    name: "BOSS",
    style: "font-sans font-semibold tracking-[0.28em] text-lg",
    subtitle: "Tailoring",
  },
  {
    slug: "massimo-dutti",
    name: "Massimo Dutti",
    style: "font-serif text-[21px] tracking-[0.04em] font-normal",
    subtitle: "Cuir & lin",
  },
  {
    slug: "max-mara",
    name: "MaxMara",
    style: "font-serif tracking-[0.08em] text-[22px] font-medium",
    subtitle: "Cachemire",
  },
  {
    slug: "sandro",
    name: "sandro",
    style: "font-sans lowercase tracking-[0.24em] text-lg font-medium",
    subtitle: "Paris",
  },
  {
    slug: "maje",
    name: "maje",
    style: "font-sans lowercase tracking-[0.28em] text-xl font-normal",
    subtitle: "Paris",
  },
  {
    slug: "sezane",
    name: "SÉZANE",
    style: "font-serif tracking-[0.2em] text-[17px] font-medium",
    subtitle: "Maille & soie",
  },
];

export function BrandGrid() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {PRIZED_BRANDS.map((brand, i) => (
        <Reveal key={brand.slug} delay={i * 0.03} y={14}>
          <Link
            href={`/catalogue?brand=${brand.slug}`}
            className="group flex h-28 flex-col items-center justify-center rounded-xl border border-[#E5E2DC] bg-white px-4 text-center transition-all duration-300 hover:-translate-y-0.5 hover:border-[#111110]"
          >
            <span className={`text-[#111110] leading-none ${brand.style}`}>
              {brand.name}
            </span>
            {brand.subtitle && (
              <span className="mt-2 text-[10px] uppercase tracking-[0.16em] text-[#66635E] transition-colors group-hover:text-[#111110]">
                {brand.subtitle}
              </span>
            )}
          </Link>
        </Reveal>
      ))}
    </div>
  );
}
