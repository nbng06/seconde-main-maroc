"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { trackUserEvent } from "@/lib/personalization";

const LEGACY_STORAGE_KEY = "sahla_favorites_v1";
const PENDING_FAV_KEY = "sahla_pending_favorite";
const EVENT_NAME = "sahla:favorites-changed";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMPTY_IDS: string[] = [];

export function isUuid(value: string): boolean {
  return UUID_RE.test(value);
}

function userDemoStorageKey(userId: string): string {
  return `sahla_demo_favs_${userId}`;
}

function readDemoFavs(userId: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(userDemoStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id) => typeof id === "string" && !isUuid(id))
      : [];
  } catch {
    return [];
  }
}

function writeDemoFavs(userId: string, ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    const demoOnly = ids.filter((id) => !isUuid(id));
    window.localStorage.setItem(userDemoStorageKey(userId), JSON.stringify(demoOnly));
  } catch {
    // Ignore storage quota errors
  }
}

function broadcastChange(ids: string[]) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<string[]>(EVENT_NAME, { detail: ids }));
}

export function useFavorites() {
  const { user, loading: authLoading, openAuthPrompt } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const fetchUserFavorites = useCallback(async (userId: string) => {
    const demoFavs = readDemoFavs(userId);
    const supabase = getSupabaseClient();
    if (!supabase) return demoFavs;

    const { data, error } = await supabase
      .from("favorites")
      .select("listing_id")
      .eq("user_id", userId);

    if (error || !data) {
      return demoFavs;
    }

    const dbFavs = data
      .map((row) => row.listing_id)
      .filter((id): id is string => typeof id === "string");

    return Array.from(new Set([...dbFavs, ...demoFavs]));
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      // Remove legacy anonymous favorites so logged-out state stays clean
      try {
        window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      } catch {
        // Ignore
      }
    }

    if (authLoading) return;

    if (!user) {
      setFavoriteIds([]);
      return;
    }

    let active = true;
    const uid = user.id;

    fetchUserFavorites(uid).then(async (ids) => {
      if (!active) return;
      let merged = ids;

      // Apply pending favorite clicked right before sign-in
      if (typeof window !== "undefined") {
        let queued: string | null = null;
        try {
          queued = window.sessionStorage.getItem(PENDING_FAV_KEY);
          if (queued) window.sessionStorage.removeItem(PENDING_FAV_KEY);
        } catch {
          queued = null;
        }

        if (queued && !merged.includes(queued)) {
          merged = [...merged, queued];
          if (isUuid(queued)) {
            const supabase = getSupabaseClient();
            if (supabase) {
              await supabase
                .from("favorites")
                .upsert({ user_id: uid, listing_id: queued }, { onConflict: "user_id,listing_id" });
            }
          } else {
            writeDemoFavs(uid, merged);
          }
          broadcastChange(merged);
        }
      }

      if (active) setFavoriteIds(merged);
    });

    const onSync = (ev: Event) => {
      const detail = (ev as CustomEvent<string[]>).detail;
      if (Array.isArray(detail)) {
        setFavoriteIds(detail);
      }
    };

    const onStorage = (ev: StorageEvent) => {
      if (ev.key === userDemoStorageKey(uid)) {
        fetchUserFavorites(uid).then((ids) => {
          if (active) setFavoriteIds(ids);
        });
      }
    };

    window.addEventListener(EVENT_NAME, onSync);
    window.addEventListener("storage", onStorage);
    return () => {
      active = false;
      window.removeEventListener(EVENT_NAME, onSync);
      window.removeEventListener("storage", onStorage);
    };
  }, [user, authLoading, fetchUserFavorites]);

  const toggleFavorite = useCallback(
    async (id: string) => {
      if (!user) {
        if (typeof window !== "undefined") {
          try {
            window.sessionStorage.setItem(PENDING_FAV_KEY, id);
          } catch {
            // Ignore
          }
        }
        openAuthPrompt({
          title: "Enregistrez vos favoris",
          description:
            "Connectez-vous ou créez un compte gratuit pour sauvegarder cette pièce et retrouver vos favoris sur tous vos appareils.",
        });
        return { ok: false, requiresAuth: true as const };
      }

      const wasLiked = favoriteIds.includes(id);
      const next = wasLiked
        ? favoriteIds.filter((item) => item !== id)
        : [...favoriteIds, id];

      // Optimistic update
      setFavoriteIds(next);
      broadcastChange(next);
      setPendingId(id);

      try {
        if (isUuid(id)) {
          const supabase = getSupabaseClient();
          if (supabase) {
            const { error } = wasLiked
              ? await supabase
                  .from("favorites")
                  .delete()
                  .eq("user_id", user.id)
                  .eq("listing_id", id)
              : await supabase
                  .from("favorites")
                  .upsert(
                    { user_id: user.id, listing_id: id },
                    { onConflict: "user_id,listing_id" }
                  );
            if (error) throw error;
          }
        } else {
          writeDemoFavs(user.id, next);
        }
        if (!wasLiked) {
          trackUserEvent(user.id, {
            event_type: "favorite_add",
            listing_ref: id,
          });
        }
        return { ok: true, requiresAuth: false as const };
      } catch {
        // Rollback on failure
        setFavoriteIds(favoriteIds);
        broadcastChange(favoriteIds);
        return { ok: false, requiresAuth: false as const };
      } finally {
        setPendingId((cur) => (cur === id ? null : cur));
      }
    },
    [user, favoriteIds, openAuthPrompt]
  );

  const isFavorite = useCallback(
    (id: string) => Boolean(user) && favoriteIds.includes(id),
    [user, favoriteIds]
  );

  return {
    favoriteIds: user ? favoriteIds : EMPTY_IDS,
    toggleFavorite,
    isFavorite,
    pendingId,
    count: user ? favoriteIds.length : 0,
  };
}
