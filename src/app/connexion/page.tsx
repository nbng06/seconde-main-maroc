"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, AlertCircle, Eye, EyeOff, LogOut } from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/use-auth";

function getEmailRedirectUrl(nextPath: string): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  const suffix =
    nextPath && nextPath !== "/" ? `?next=${encodeURIComponent(nextPath)}` : "";
  if (configured) return `${configured}/connexion/${suffix}`;
  if (typeof window !== "undefined") {
    const base = window.location.pathname.replace(/\/connexion\/?$/, "");
    return `${window.location.origin}${base}/connexion/${suffix}`;
  }
  return `https://nbng06.github.io/seconde-main-maroc/connexion/${suffix}`;
}

function safeNext(raw: string | null): string {
  if (raw && raw.startsWith("/") && !raw.startsWith("//")) {
    return raw;
  }
  return "/mon-compte";
}

function ConnexionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "signup" ? "signup" : "login";
  const nextPath = safeNext(searchParams.get("next"));

  const { user, firstName, signOut } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [firstNameInput, setFirstNameInput] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [genderPreference, setGenderPreference] = useState<"femme" | "homme" | "">("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  async function handleSignOut() {
    await signOut();
    setMessage(null);
    setError(null);
    setPassword("");
    setConfirmPassword("");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);

    const trimmedFirstName = firstNameInput.trim();
    if (mode === "signup" && trimmedFirstName.length < 2) {
      setError("Veuillez renseigner votre prénom.");
      return;
    }

    if (mode === "signup" && !genderPreference) {
      setError("Veuillez sélectionner votre préférence (Femme ou Homme).");
      return;
    }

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
        const { error: err } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (err) throw err;
        router.push(nextPath);
      } else {
        const { error: err } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: getEmailRedirectUrl(nextPath),
            data: {
              first_name: trimmedFirstName,
              full_name: trimmedFirstName,
              gender_preference: genderPreference,
            },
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
          {user
            ? `Bonjour ${firstName}`
            : mode === "login"
              ? "Content de te revoir"
              : "Créer un compte"}
        </h1>
        <p className="mt-2 text-sm text-[#66635E]">
          {user
            ? user.email
            : mode === "login"
              ? "Connecte-toi pour gérer tes annonces et tes favoris."
              : "Rejoins Sahla pour vendre ou sauvegarder tes pièces."}
        </p>
      </div>

      {user ? (
        <div className="mt-8 space-y-4 rounded-2xl border border-[#E5E2DC] bg-white p-6 text-center md:p-8">
          <div className="flex items-start gap-2.5 rounded-xl border border-[#E5E2DC] bg-[#F2F0EB] p-4 text-left text-xs text-[#111110]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>Vous êtes bien connecté(e) à votre compte Sahla.</span>
          </div>
          <div className="flex flex-col gap-2.5 pt-1">
            {nextPath !== "/mon-compte" && (
              <Link href={nextPath} className="btn-primary w-full justify-center">
                Continuer
              </Link>
            )}
            <Link
              href="/mon-compte"
              className={`${nextPath !== "/mon-compte" ? "btn-secondary" : "btn-primary"} w-full justify-center`}
            >
              Accéder à mon compte
            </Link>
            <Link href="/catalogue" className="btn-secondary w-full justify-center">
              Voir le catalogue
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="mt-1 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#E5E2DC] py-2.5 text-xs font-medium text-[#66635E] transition-colors hover:border-[#8B2635]/50 hover:text-[#8B2635]"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
              Se déconnecter
            </button>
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

          {mode === "signup" && (
            <>
              <div>
                <label htmlFor="auth-firstname" className="field-label">
                  Prénom <span className="text-[#8B2635]">*</span>
                </label>
                <input
                  id="auth-firstname"
                  type="text"
                  required
                  minLength={2}
                  autoComplete="given-name"
                  value={firstNameInput}
                  onChange={(e) => setFirstNameInput(e.target.value)}
                  placeholder="Ex. Youssef"
                  className="field-input"
                />
              </div>

              <div>
                <p className="field-label">
                  Vous cherchez plutôt <span className="text-[#8B2635]">*</span>
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(["femme", "homme"] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      aria-pressed={genderPreference === g}
                      onClick={() => setGenderPreference(g)}
                      className={`rounded-xl border py-2.5 text-xs font-medium capitalize transition-colors ${
                        genderPreference === g
                          ? "border-[#111110] bg-[#111110] text-[#FAF9F6]"
                          : "border-[#E5E2DC] bg-[#FAF9F6] text-[#4F4C47] hover:border-[#111110]"
                      }`}
                    >
                      {g === "femme" ? "Femme" : "Homme"}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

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

export default function ConnexionPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-5 py-20 text-center text-sm text-[#66635E]">
          Chargement…
        </div>
      }
    >
      <ConnexionContent />
    </Suspense>
  );
}
