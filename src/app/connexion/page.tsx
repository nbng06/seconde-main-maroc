"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase/client";

export default function ConnexionPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);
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
        setMessage("Connexion réussie.");
      } else {
        const { error: err } = await supabase.auth.signUp({
          email,
          password,
        });
        if (err) throw err;
        setMessage("Compte créé. Vérifiez votre boîte mail pour confirmer.");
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
          {mode === "login" ? "Content de te revoir" : "Créer un compte"}
        </h1>
        <p className="mt-2 text-sm text-[#66635E]">
          {mode === "login"
            ? "Connecte-toi pour gérer tes annonces et tes demandes."
            : "Rejoins Sahla pour vendre ou sauvegarder tes pièces."}
        </p>
      </div>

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
          <input
            id="auth-password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="field-input"
          />
        </div>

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
          <Link href="/cgu" className="underline underline-offset-2 text-[#111110]">
            CGU
          </Link>{" "}
          et notre{" "}
          <Link
            href="/confidentialite"
            className="underline underline-offset-2 text-[#111110]"
          >
            politique de confidentialité
          </Link>{" "}
          (loi 09-08).
        </p>
      </form>
    </div>
  );
}
