"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DEMO_LISTINGS } from "@/data/demo-listings";
import { fetchPublicMarketplaceListings } from "@/lib/listings-service";
import { fetchRecentUserEvents, rankListingsForUser, type UserEventRow } from "@/lib/personalization";
import { useAuth } from "@/lib/use-auth";
import { ListingCard } from "@/components/ListingCard";
import { Reveal } from "@/components/MotionPrimitives";
import type { ListingRecord } from "@/lib/types";

export function PersonalizedHomeGrid() {
  const { user, profile } = useAuth();
  const [liveListings, setLiveListings] = useState<ListingRecord[]>([]);
  const [events, setEvents] = useState<UserEventRow[]>([]);

  useEffect(() => {
    let mounted = true;
    fetchPublicMarketplaceListings().then((rows) => {
      if (mounted && rows.length > 0) setLiveListings(rows);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setEvents((prev) => (prev.length === 0 ? prev : []));
      return;
    }
    let mounted = true;
    fetchRecentUserEvents(user.id).then((rows) => {
      if (mounted) setEvents(rows);
    });
    return () => {
      mounted = false;
    };
  }, [user]);

  const isPersonalized = Boolean(
    user &&
      (profile?.gender_preference ||
        (profile?.preferred_brands?.length ?? 0) > 0 ||
        (profile?.preferred_materials?.length ?? 0) > 0 ||
        events.length > 0)
  );

  const displayed = useMemo(() => {
    const base = liveListings.length > 0 ? liveListings : DEMO_LISTINGS;
    const ranked = isPersonalized
      ? rankListingsForUser(base, profile, events)
      : base;
    return ranked.slice(0, 8);
  }, [liveListings, isPersonalized, profile, events]);

  const subtitle = isPersonalized
    ? profile?.gender_preference === "femme"
      ? "Pour vous · Femme"
      : profile?.gender_preference === "homme"
        ? "Pour vous · Homme"
        : "Sélection pour vous"
    : "Sélection actuelle";

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
      <Reveal>
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs text-[#66635E]">{subtitle}</p>
            <h2 className="mt-1 font-serif text-3xl text-[#111110] md:text-4xl">
              En ce moment
            </h2>
          </div>
          <Link
            href="/catalogue"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111110] underline underline-offset-4"
          >
            Voir tout le catalogue
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </Reveal>

      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
        {displayed.map((item) => (
          <ListingCard key={item.id} listing={item} />
        ))}
      </div>
    </section>
  );
}
