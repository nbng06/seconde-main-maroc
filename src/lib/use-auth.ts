"use client";

import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabase/client";

export interface UserProfile {
  id: string;
  username: string;
  full_name: string | null;
  city: string;
  phone_number: string | null;
  age: number | null;
  transaction_mode: "hand_delivery" | "shipping" | "both";
}

function deriveFirstName(profile: UserProfile | null, user: User | null): string {
  const rawName =
    profile?.full_name?.trim() ||
    (typeof user?.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "") ||
    "";

  if (rawName) {
    const first = rawName.split(/\s+/)[0];
    return first.charAt(0).toUpperCase() + first.slice(1);
  }

  const email = user?.email || "";
  if (email) {
    const local = email.split("@")[0].split(/[._-]/)[0];
    if (local) return local.charAt(0).toUpperCase() + local.slice(1);
  }

  return "Mon compte";
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (uid: string) => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { data } = await supabase
      .from("profiles")
      .select("id, username, full_name, city, phone_number, age, transaction_mode")
      .eq("id", uid)
      .maybeSingle();
    if (data) setProfile(data as UserProfile);
  }, []);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      const currentUser = data.session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        await loadProfile(currentUser.id);
      } else {
        setProfile(null);
      }
      if (mounted) setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        await loadProfile(nextUser.id);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    const onProfileUpdated = () => {
      supabase.auth.getSession().then(({ data }) => {
        const uid = data.session?.user?.id;
        if (uid && mounted) loadProfile(uid);
      });
    };
    window.addEventListener("sahla:profile-updated", onProfileUpdated);

    return () => {
      mounted = false;
      subscription.unsubscribe();
      window.removeEventListener("sahla:profile-updated", onProfileUpdated);
    };
  }, [loadProfile]);

  const signOut = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user) {
      await loadProfile(user.id);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("sahla:profile-updated"));
      }
    }
  }, [user, loadProfile]);

  const firstName = user ? deriveFirstName(profile, user) : "";

  return { user, profile, firstName, loading, signOut, refreshProfile };
}
