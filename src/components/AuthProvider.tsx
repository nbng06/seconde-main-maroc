"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, X } from "lucide-react";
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
  gender_preference: "femme" | "homme" | null;
  preferred_brands: string[];
  preferred_materials: string[];
  preferred_colors: string[];
  is_admin: boolean;
}

export interface AuthPromptOptions {
  title?: string;
  description?: string;
  next?: string;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  firstName: string;
  unreadNotifications: number;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  openAuthPrompt: (options?: AuthPromptOptions) => void;
  closeAuthPrompt: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function deriveFirstName(profile: UserProfile | null, user: User | null): string {
  const rawName =
    (typeof user?.user_metadata?.first_name === "string"
      ? user.user_metadata.first_name.trim()
      : "") ||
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

function safeNextPath(path: string | undefined, fallback: string): string {
  const candidate = path || fallback || "/";
  if (candidate.startsWith("/") && !candidate.startsWith("//")) {
    return candidate;
  }
  return "/";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [loading, setLoading] = useState(true);
  const [prompt, setPrompt] = useState<AuthPromptOptions | null>(null);

  const loadUnreadCount = useCallback(async (uid: string) => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { count, error } = await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", uid)
      .eq("is_read", false);
    if (!error && typeof count === "number") {
      setUnreadNotifications(count);
    }
  }, []);

  const loadProfile = useCallback(async (uid: string) => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { data, error } = await supabase
      .from("profiles")
      .select(
        "id, username, full_name, city, phone_number, age, transaction_mode, gender_preference, preferred_brands, preferred_materials, preferred_colors, is_admin"
      )
      .eq("id", uid)
      .maybeSingle();

    if (!error && data) {
      setProfile({
        ...(data as Omit<UserProfile, "preferred_brands" | "preferred_materials" | "preferred_colors" | "is_admin">),
        preferred_brands: Array.isArray(data.preferred_brands) ? data.preferred_brands : [],
        preferred_materials: Array.isArray(data.preferred_materials) ? data.preferred_materials : [],
        preferred_colors: Array.isArray(data.preferred_colors) ? data.preferred_colors : [],
        is_admin: Boolean(data.is_admin),
      });
    }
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
        await Promise.all([
          loadProfile(currentUser.id),
          loadUnreadCount(currentUser.id),
        ]);
      } else {
        setProfile(null);
        setUnreadNotifications(0);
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
        setPrompt(null);
        await Promise.all([
          loadProfile(nextUser.id),
          loadUnreadCount(nextUser.id),
        ]);
      } else {
        setProfile(null);
        setUnreadNotifications(0);
      }
      setLoading(false);
    });

    const onProfileUpdated = () => {
      supabase.auth.getSession().then(({ data }) => {
        const uid = data.session?.user?.id;
        if (uid && mounted) {
          void loadProfile(uid);
          void loadUnreadCount(uid);
        }
      });
    };

    const onNotificationsUpdated = () => {
      supabase.auth.getSession().then(({ data }) => {
        const uid = data.session?.user?.id;
        if (uid && mounted) void loadUnreadCount(uid);
      });
    };

    window.addEventListener("sahla:profile-updated", onProfileUpdated);
    window.addEventListener("sahla:notifications-updated", onNotificationsUpdated);
    window.addEventListener("focus", onNotificationsUpdated);

    return () => {
      mounted = false;
      subscription.unsubscribe();
      window.removeEventListener("sahla:profile-updated", onProfileUpdated);
      window.removeEventListener("sahla:notifications-updated", onNotificationsUpdated);
      window.removeEventListener("focus", onNotificationsUpdated);
    };
  }, [loadProfile, loadUnreadCount]);

  useEffect(() => {
    if (user?.id) {
      void loadUnreadCount(user.id);
    }
  }, [pathname, user?.id, loadUnreadCount]);

  useEffect(() => {
    if (!prompt) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPrompt(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [prompt]);

  const signOut = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setProfile(null);
    setUnreadNotifications(0);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user) {
      await loadProfile(user.id);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("sahla:profile-updated"));
      }
    }
  }, [user, loadProfile]);

  const refreshNotifications = useCallback(async () => {
    if (user) {
      await loadUnreadCount(user.id);
    }
  }, [user, loadUnreadCount]);

  const openAuthPrompt = useCallback(
    (options?: AuthPromptOptions) => {
      setPrompt({
        title: options?.title || "Enregistrez vos favoris",
        description:
          options?.description ||
          "Connectez-vous ou créez un compte gratuit pour sauvegarder vos pièces préférées et les retrouver partout.",
        next: safeNextPath(options?.next, pathname || "/"),
      });
    },
    [pathname]
  );

  const closeAuthPrompt = useCallback(() => setPrompt(null), []);

  const firstName = user ? deriveFirstName(profile, user) : "";

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      firstName,
      unreadNotifications,
      loading,
      signOut,
      refreshProfile,
      refreshNotifications,
      openAuthPrompt,
      closeAuthPrompt,
    }),
    [
      user,
      profile,
      firstName,
      unreadNotifications,
      loading,
      signOut,
      refreshProfile,
      refreshNotifications,
      openAuthPrompt,
      closeAuthPrompt,
    ]
  );

  const nextParam = encodeURIComponent(safeNextPath(prompt?.next, pathname || "/"));

  return (
    <AuthContext.Provider value={value}>
      {children}

      {prompt && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#111110]/45 p-5 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-prompt-title"
          onClick={closeAuthPrompt}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-[#E5E2DC] bg-[#FAF9F6] p-7 text-center shadow-xl"
          >
            <div className="flex justify-end -mr-2 -mt-2">
              <button
                type="button"
                onClick={closeAuthPrompt}
                aria-label="Fermer"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#66635E] transition-colors hover:bg-[#EFECE6] hover:text-[#111110]"
              >
                <X className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#E5E2DC] bg-white text-[#111110]">
              <Heart className="h-5 w-5" strokeWidth={1.5} />
            </div>

            <h2
              id="auth-prompt-title"
              className="mt-4 font-serif text-2xl text-[#111110]"
            >
              {prompt.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#66635E]">
              {prompt.description}
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <Link
                href={`/connexion?mode=login&next=${nextParam}`}
                onClick={closeAuthPrompt}
                className="btn-primary w-full justify-center py-3 text-xs"
              >
                Se connecter
              </Link>
              <Link
                href={`/connexion?mode=signup&next=${nextParam}`}
                onClick={closeAuthPrompt}
                className="btn-secondary w-full justify-center py-3 text-xs"
              >
                Créer un compte
              </Link>
            </div>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuthContext must be used inside <AuthProvider />");
  }
  return ctx;
}
