import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { DEMO_LISTINGS } from "@/data/demo-listings";
import { CONDITION_MAP, formatMad } from "@/lib/taxonomy";
import { buildListingWhatsAppUrl } from "@/lib/whatsapp";
import { ListingGallery } from "@/components/ListingGallery";

export function generateStaticParams() {
  return DEMO_LISTINGS.map((item) => ({ id: item.id }));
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
    {
      label: "Article de face",
      caption: "Vue d’ensemble de la pièce",
      url: listing.photo_front_url,
    },
    {
      label: "Étiquette marque",
      caption: "Preuve d’authenticité et taille",
      url: listing.photo_brand_tag_url,
    },
    {
      label: "Étiquette composition",
      caption: "Preuve des matières nobles",
      url: listing.photo_composition_tag_url,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-14">
      <Link
        href="/catalogue"
        className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#655D54] hover:text-[#1C1917]"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
        Retour au catalogue
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-6">
          <ListingGallery
            brandName={listing.brand_name}
            title={listing.title}
            items={galleryItems}
          />
        </div>

        <div className="flex flex-col lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#8C6D46]">
              {listing.brand_name}
            </p>
            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#655D54]">
              <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />
              {listing.city}
            </span>
          </div>

          <h1 className="mt-3 font-serif text-3xl leading-tight text-[#1C1917] md:text-5xl">
            {listing.title}
          </h1>

          <p className="mt-5 font-serif text-3xl text-[#1C1917]">
            {formatMad(listing.price_mad)}
          </p>

          <p className="mt-5 text-sm leading-relaxed text-[#655D54]">
            {listing.description}
          </p>

          <div className="mt-7 border-y border-[#DFD8CB] py-6">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 text-sm">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.16em] text-[#655D54]">
                  Composition
                </dt>
                <dd className="mt-1 font-medium text-[#1C1917]">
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
                <dt className="text-[10px] uppercase tracking-[0.16em] text-[#655D54]">
                  Taille
                </dt>
                <dd className="mt-1 font-medium text-[#1C1917]">
                  {listing.size_label}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.16em] text-[#655D54]">
                  État
                </dt>
                <dd className="mt-1 font-medium text-[#1C1917]">
                  {condition?.label}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.16em] text-[#655D54]">
                  Couleur
                </dt>
                <dd className="mt-1 font-medium text-[#1C1917]">
                  {listing.color}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[10px] uppercase tracking-[0.16em] text-[#655D54]">
                  Mesures à plat
                </dt>
                <dd className="mt-1 text-[#1C1917]">{listing.measurements}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-7">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full py-4"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.6} />
              Contacter le vendeur sur WhatsApp
            </a>
            <p className="mt-3 text-center text-[11px] text-[#655D54]">
              Le message WhatsApp est pré-rempli avec le titre et le lien de
              l’annonce.
            </p>
          </div>

          <div className="mt-8 border border-[#DFD8CB] bg-[#FCFAF6] p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#4A5240]" strokeWidth={1.5} />
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#1C1917]">
                  Vendeur : {listing.seller_name} · {listing.seller_city}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#655D54]">
                  Annonce contrôlée avec les 3 photos preuves obligatoires
                  (article de face, étiquette de marque &amp; taille, étiquette
                  de composition). Remise en main propre recommandée à{" "}
                  {listing.city}.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
