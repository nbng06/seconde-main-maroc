"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, AlertCircle, Eye, EyeOff } from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase/client";

function getEmailRedirectUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (configured) return `${configured}/connexion/`;
  if (typeof window !== "undefined") {
    const base = window.location.pathname.replace(/\/connexion\/?$/, "");
    return `${window.location.origin}${base}/connexion/`;
  }
  return "https://nbng06.github.io/seconde-main-maroc/connexion/";
}

export default function ConnexionPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [connectedEmail, setConnectedEmail] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user?.email) {
        setConnectedEmail(data.session.user.email);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user?.email) {
        setConnectedEmail(session.user.email);
        if (event === "SIGNED_IN") {
          setMessage("Votre adresse e-mail est confirmée. Bienvenue sur Sahla !");
        }
      } else {
        setConnectedEmail(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);

    if (mode === "signup" && password !== confirmPassword) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);

    try {
      const supabase = getSupabaseClient();
      if (!supabase) {
        setMessage(
          "L’interface est prête. Il suffit d’ajouter vos clés Supabase dans .env.local pour activer la connexion réelle."
        );
        return;
      }

      if (mode === "login") {
        const { data, error: err } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (err) throw err;
        setConnectedEmail(data.user?.email ?? email);
        setMessage("Connexion réussie.");
      } else {
        const { error: err } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: getEmailRedirectUrl(),
          },
        });
        if (err) throw err;
        setMessage(
          "Compte créé. Vérifiez votre boîte mail (et vos courriers indésirables) pour confirmer votre adresse."
        );
        setConfirmPassword("");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de finaliser la connexion pour le moment."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-5 py-16 md:py-24">
      <div className="text-center">
        <Link href="/" className="font-serif text-3xl text-[#111110]">
          Sahla
        </Link>
        <h1 className="mt-4 font-serif text-3xl text-[#111110]">
          {connectedEmail
            ? "Compte actif"
            : mode === "login"
              ? "Content de te revoir"
              : "Créer un compte"}
        </h1>
        <p className="mt-2 text-sm text-[#66635E]">
          {connectedEmail
            ? `Connecté avec ${connectedEmail}`
            : mode === "login"
              ? "Connecte-toi pour gérer tes annonces et tes demandes."
              : "Rejoins Sahla pour vendre ou sauvegarder tes pièces."}
        </p>
      </div>

      {connectedEmail ? (
        <div className="mt-8 space-y-4 rounded-2xl border border-[#E5E2DC] bg-white p-6 text-center md:p-8">
          <div className="flex items-start gap-2.5 rounded-xl border border-[#E5E2DC] bg-[#F2F0EB] p-4 text-left text-xs text-[#111110]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              {message ?? "Vous êtes bien connecté(e) à votre compte Sahla."}
            </span>
          </div>
          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
            <Link href="/mon-compte" className="btn-primary flex-1 justify-center">
              Mon compte
            </Link>
            <Link href="/catalogue" className="btn-secondary flex-1 justify-center">
              Voir le catalogue
            </Link>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-4 rounded-2xl border border-[#E5E2DC] bg-white p-6 md:p-8"
        >
          <div className="grid grid-cols-2 rounded-full bg-[#F2F0EB] p-1 text-xs">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setMessage(null);
                setError(null);
              }}
              className={`rounded-full py-2 font-medium transition-colors ${
                mode === "login"
                  ? "bg-white text-[#111110] shadow-xs"
                  : "text-[#66635E]"
              }`}
            >
              Connexion
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setMessage(null);
                setError(null);
              }}
              className={`rounded-full py-2 font-medium transition-colors ${
                mode === "signup"
                  ? "bg-white text-[#111110] shadow-xs"
                  : "text-[#66635E]"
              }`}
            >
              Inscription
            </button>
          </div>

          <div>
            <label htmlFor="auth-email" className="field-label">
              Adresse e-mail
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="prenom@exemple.com"
              className="field-input"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="field-label">
              Mot de passe
            </label>
            <div className="relative">
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="field-input pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword
                    ? "Masquer le mot de passe"
                    : "Afficher le mot de passe"
                }
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[#66635E] transition-colors hover:text-[#111110]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.6} />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.6} />
                )}
              </button>
            </div>
          </div>

          {mode === "signup" && (
            <div>
              <label htmlFor="auth-password-confirm" className="field-label">
                Confirmer le mot de passe
              </label>
              <div className="relative">
                <input
                  id="auth-password-confirm"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="field-input pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? "Masquer la confirmation du mot de passe"
                      : "Afficher la confirmation du mot de passe"
                  }
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[#66635E] transition-colors hover:text-[#111110]"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.6} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.6} />
                  )}
                </button>
              </div>
            </div>
          )}

          {message && (
            <div className="flex items-start gap-2 rounded-xl border border-[#E5E2DC] bg-[#F2F0EB] p-3 text-xs text-[#111110]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-[#8B2635]/30 bg-[#FDF3F4] p-3 text-xs text-[#8B2635]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading
              ? "Chargement…"
              : mode === "login"
                ? "Se connecter"
                : "Créer mon compte"}
          </button>

          <p className="pt-1 text-center text-[11px] leading-relaxed text-[#66635E]">
            En continuant, vous acceptez nos{" "}
            <Link
              href="/cgu"
              className="text-[#111110] underline underline-offset-2"
            >
              CGU
            </Link>{" "}
            et notre{" "}
            <Link
              href="/confidentialite"
              className="text-[#111110] underline underline-offset-2"
            >
              politique de confidentialité
            </Link>{" "}
            (loi 09-08).
          </p>
        </form>
      )}
    </div>
  );
}
