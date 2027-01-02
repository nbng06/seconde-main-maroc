"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowUpRight, User } from "lucide-react";
import { CONDITION_MAP, formatMad } from "@/lib/taxonomy";
import { buildListingWhatsAppUrl } from "@/lib/whatsapp";
import { fetchPublicListingById } from "@/lib/listings-service";
import { ListingGallery } from "@/components/ListingGallery";
import { FavoriteButton } from "@/components/FavoriteButton";
import { ReportListingButton } from "@/components/ReportListingButton";
import { WhatsAppContactButton } from "@/components/WhatsAppContactButton";
import { useAuth } from "@/lib/use-auth";
import { trackUserEvent } from "@/lib/personalization";
import type { ListingRecord } from "@/lib/types";

function formatAddedDate(iso: string): string {
  return new Intl.DateTimeFormat("fr-MA", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
}

function formatComposition(listing: ListingRecord): string {
  if (listing.composition_details && listing.composition_details.length > 0) {
    return listing.composition_details
      .map((entry) => (entry.pct ? `${entry.pct} % ${entry.name}` : entry.name))
      .join(" · ");
  }
  const primary = `${
    listing.composition_percentage ? `${listing.composition_percentage}% ` : ""
  }${listing.primary_material_name}`;
  return listing.secondary_material_name
    ? `${primary} · ${listing.secondary_material_name}`
    : primary;
}

function LiveListingContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") || "";
  const { user } = useAuth();
  const [listing, setListing] = useState<ListingRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    let mounted = true;
    setLoading(true);
    fetchPublicListingById(id)
      .then((row) => {
        if (mounted) setListing(row);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [id]);

  useEffect(() => {
    if (!user || !listing) return;
    trackUserEvent(user.id, {
      event_type: "view_listing",
      listing_ref: listing.id,
      department: listing.department,
      brand_slug: listing.brand_slug,
      material_slug: listing.primary_material_slug,
      color: listing.color,
    });
  }, [user, listing]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-5 py-16 text-sm text-[#66635E] md:px-8">
        Chargement de l’annonce…
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="font-serif text-3xl text-[#111110]">
          Annonce introuvable
        </h1>
        <p className="mt-2 text-sm text-[#66635E]">
          Cette pièce n’est plus disponible ou est en attente de vérification.
        </p>
        <Link href="/catalogue" className="btn-primary mt-6">
          Retour au catalogue
        </Link>
      </div>
    );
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
        <div className="min-w-0 lg:col-span-6">
          <ListingGallery
            brandName={listing.brand_name}
            title={listing.title}
            items={galleryItems}
          />
        </div>

        <div className="flex min-w-0 flex-col lg:col-span-6">
          <Link
            href={`/catalogue?brand=${listing.brand_slug}`}
            className="w-fit max-w-full break-words text-xs font-medium uppercase tracking-[0.16em] text-[#7A5C3E] underline-offset-4 hover:underline"
          >
            {listing.brand_name}
          </Link>

          <h1 className="mt-2 break-words font-serif text-3xl leading-tight text-[#111110] md:text-5xl">
            {listing.title}
          </h1>

          <p className="mt-4 font-serif text-3xl tabular-nums text-[#111110]">
            {formatMad(listing.price_mad)}
          </p>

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
                  {formatComposition(listing)}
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
                  {listing.color || "—"}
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
              {listing.measurements && (
                <div className="col-span-2">
                  <dt className="text-[11px] uppercase tracking-[0.12em] text-[#66635E]">
                    Mesures à plat
                  </dt>
                  <dd className="mt-1 text-[#111110]">{listing.measurements}</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="mt-6">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[#66635E]">
              Description
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#4F4C47]">
              {listing.description}
            </p>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <WhatsAppContactButton
              href={whatsappUrl}
              label="Contacter le vendeur sur WhatsApp"
              lockedLabel="Se connecter pour contacter le vendeur"
              promptTitle="Connectez-vous pour contacter le vendeur"
              promptDescription="Créez un compte gratuitement ou connectez-vous pour échanger avec le vendeur sur WhatsApp."
            />
            <FavoriteButton listingId={listing.id} />
          </div>

          <ReportListingButton listingId={listing.id} />

          <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-[#E5E2DC] bg-white p-4">
            <div className="flex min-w-0 items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F2F0EB] text-[#111110]">
                <User className="h-5 w-5" strokeWidth={1.5} />
              </div>
              <div className="min-w-0">
                <p className="break-words text-sm font-semibold text-[#111110]">
                  {listing.seller_name}
                </p>
                <p className="break-words text-xs text-[#66635E]">
                  {listing.seller_age > 0 ? `${listing.seller_age} ans · ` : ""}
                  {listing.seller_city} · {listing.seller_transaction_modes}
                </p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-[#C9C4BA]" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LiveAnnoncePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-5 py-16 text-sm text-[#66635E] md:px-8">
          Chargement de l’annonce…
        </div>
      }
    >
      <LiveListingContent />
    </Suspense>
  );
}
