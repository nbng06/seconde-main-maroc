import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, User } from "lucide-react";
import { DEMO_LISTINGS } from "@/data/demo-listings";
import { CONDITION_MAP, formatMad } from "@/lib/taxonomy";
import { buildListingWhatsAppUrl } from "@/lib/whatsapp";
import { ListingGallery } from "@/components/ListingGallery";
import { FavoriteButton } from "@/components/FavoriteButton";
import { ReportListingButton } from "@/components/ReportListingButton";
import { WhatsAppContactButton } from "@/components/WhatsAppContactButton";

export function generateStaticParams() {
  return DEMO_LISTINGS.map((item) => ({ id: item.id }));
}

function formatAddedDate(iso: string): string {
  return new Intl.DateTimeFormat("fr-MA", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = DEMO_LISTINGS.find((item) => item.id === id);

  if (!listing) {
    notFound();
  }

  const condition = CONDITION_MAP[listing.condition];
  const whatsappUrl = buildListingWhatsAppUrl({
    sellerPhone: listing.seller_whatsapp,
    listingId: listing.id,
    title: listing.title,
    brand: listing.brand_name,
    priceMad: listing.price_mad,
    city: listing.city,
  });

  const galleryItems = [
    { label: "Photo principale", url: listing.photo_front_url },
    { label: "Étiquette marque", url: listing.photo_brand_tag_url },
    { label: "Étiquette composition", url: listing.photo_composition_tag_url },
  ];

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-12">
      <Link
        href="/catalogue"
        className="inline-flex items-center gap-2 text-xs text-[#66635E] hover:text-[#111110]"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
        Retour au catalogue
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-6">
          <ListingGallery
            brandName={listing.brand_name}
            title={listing.title}
            items={galleryItems}
          />
        </div>

        <div className="flex flex-col lg:col-span-6">
          {/* Marque cliquable */}
          <Link
            href={`/catalogue?brand=${listing.brand_slug}`}
            className="w-fit text-xs font-medium uppercase tracking-[0.16em] text-[#7A5C3E] underline-offset-4 hover:underline"
          >
            {listing.brand_name}
          </Link>

          <h1 className="mt-2 font-serif text-3xl leading-tight text-[#111110] md:text-5xl">
            {listing.title}
          </h1>

          <p className="mt-4 font-serif text-3xl tabular-nums text-[#111110]">
            {formatMad(listing.price_mad)}
          </p>

          {/* Informations détaillées AVANT la description */}
          <div className="mt-6 border-y border-[#E5E2DC] py-6">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 text-sm">
              <div>
                <dt className="text-[11px] uppercase tracking-[0.12em] text-[#66635E]">
                  Taille
                </dt>
                <dd className="mt-1 font-medium text-[#111110]">
                  {listing.size_label}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.12em] text-[#66635E]">
                  Composition
                </dt>
                <dd className="mt-1 font-medium text-[#111110]">
                  {listing.composition_percentage
                    ? `${listing.composition_percentage}% `
                    : ""}
                  {listing.primary_material_name}
                  {listing.secondary_material_name
                    ? ` · ${listing.secondary_material_name}`
                    : ""}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.12em] text-[#66635E]">
                  État
                </dt>
                <dd className="mt-1 font-medium text-[#111110]">
                  {condition?.label}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.12em] text-[#66635E]">
                  Couleur
                </dt>
                <dd className="mt-1 font-medium text-[#111110]">
                  {listing.color}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.12em] text-[#66635E]">
                  Ajouté le
                </dt>
                <dd className="mt-1 font-medium text-[#111110]">
                  {formatAddedDate(listing.created_at)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.12em] text-[#66635E]">
                  Ville
                </dt>
                <dd className="mt-1 font-medium">
                  <Link
                    href={`/catalogue?city=${encodeURIComponent(listing.city)}`}
                    className="text-[#111110] underline decoration-[#C9C4BA] underline-offset-4 hover:decoration-[#111110]"
                  >
                    {listing.city}
                  </Link>
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[11px] uppercase tracking-[0.12em] text-[#66635E]">
                  Mesures à plat
                </dt>
                <dd className="mt-1 text-[#111110]">{listing.measurements}</dd>
              </div>
            </dl>
          </div>

          {/* Description placée APRÈS les caractéristiques */}
          <div className="mt-6">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[#66635E]">
              Description
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#4F4C47]">
              {listing.description}
            </p>
          </div>

          {/* Actions principales : WhatsApp + Favori */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <WhatsAppContactButton
              href={whatsappUrl}
              label="Contacter le vendeur sur WhatsApp"
              lockedLabel="Se connecter pour contacter le vendeur"
              promptTitle="Connectez-vous pour contacter le vendeur"
              promptDescription="Créez un compte gratuitement ou connectez-vous pour échanger avec le vendeur sur WhatsApp."
              className="btn-primary flex-1 py-3.5"
              lockedClassName="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#C9C4BA] bg-[#F2F0EB] px-5 py-3.5 text-center text-xs font-medium text-[#4F4C47] transition-colors hover:border-[#111110] hover:text-[#111110]"
            />
            <FavoriteButton listingId={listing.id} />
          </div>

          <ReportListingButton listingId={listing.id} />

          {/* Vendeur mis en valeur & cliquable vers son dressing */}
          <Link
            href={`/vendeurs/${listing.seller_slug}`}
            className="group mt-6 flex items-center justify-between rounded-2xl border border-[#E5E2DC] bg-white p-4 transition-colors hover:border-[#111110]"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F2F0EB] text-[#111110]">
                <User className="h-5 w-5" strokeWidth={1.5} />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#111110] group-hover:underline underline-offset-4">
                  {listing.seller_name}
                </p>
                <p className="text-xs text-[#66635E]">
                  {listing.seller_age} ans · {listing.seller_city} ·{" "}
                  {listing.seller_transaction_modes}
                </p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-[#66635E] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#111110]" />
          </Link>
        </div>
      </div>
    </div>
  );
}
