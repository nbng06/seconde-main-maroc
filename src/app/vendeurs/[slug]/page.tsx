import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Package, User } from "lucide-react";
import { DEMO_LISTINGS, getSellerProfiles } from "@/data/demo-listings";
import { ListingCard } from "@/components/ListingCard";

export function generateStaticParams() {
  return getSellerProfiles().map((s) => ({ slug: s.slug }));
}

export default async function SellerDressingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const seller = getSellerProfiles().find((s) => s.slug === slug);

  if (!seller) {
    notFound();
  }

  const sellerListings = DEMO_LISTINGS.filter(
    (item) => item.seller_slug === slug
  );

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-14">
      <Link
        href="/catalogue"
        className="inline-flex items-center gap-2 text-xs text-[#66635E] hover:text-[#111110]"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
        Retour au catalogue
      </Link>

      <div className="mt-6 flex flex-col justify-between gap-6 rounded-2xl border border-[#E5E2DC] bg-white p-6 sm:flex-row sm:items-center md:p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#F2F0EB] text-[#111110]">
            <User className="h-7 w-7" strokeWidth={1.4} />
          </div>
          <div>
            <h1 className="font-serif text-3xl text-[#111110] md:text-4xl">
              {seller.name}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#66635E]">
              <span>{seller.age} ans</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {seller.city}
              </span>
              <span className="inline-flex items-center gap-1">
                <Package className="h-3.5 w-3.5" />
                {seller.transaction_modes}
              </span>
            </div>
          </div>
        </div>

        <p className="text-xs font-medium text-[#66635E]">
          {sellerListings.length} article{sellerListings.length > 1 ? "s" : ""}{" "}
          en ligne
        </p>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
        {sellerListings.map((item) => (
          <ListingCard key={item.id} listing={item} />
        ))}
      </div>
    </div>
  );
}
