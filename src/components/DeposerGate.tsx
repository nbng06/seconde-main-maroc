"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { useAuth } from "@/lib/use-auth";
import { DepositForm } from "@/components/DepositForm";

export function DeposerGate() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-5 py-16 text-sm text-[#66635E] md:px-8">
        Chargement…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-5 py-16 md:py-24">
        <div className="rounded-2xl border border-[#E5E2DC] bg-white p-10 text-center md:p-14">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#E5E2DC] bg-[#FAF9F6] text-[#111110]">
            <Lock className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <h1 className="mt-5 font-serif text-3xl text-[#111110] md:text-4xl">
            Déposer une pièce
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#66635E]">
            Connectez-vous ou créez un compte gratuit pour publier une annonce
            et la gérer depuis votre espace.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/connexion?mode=login&next=/deposer"
              className="btn-primary justify-center px-6"
            >
              Se connecter
            </Link>
            <Link
              href="/connexion?mode=signup&next=/deposer"
              className="btn-secondary justify-center px-6"
            >
              Créer un compte
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:px-8 md:py-14">
      <div className="border-b border-[#E5E2DC] pb-6">
        <h1 className="font-serif text-4xl text-[#111110] md:text-5xl">
          Déposer une pièce
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#66635E]">
          Ajoutez trois photos nettes et distinctes puis complétez les
          informations de la pièce.
        </p>
      </div>

      <div className="mt-8">
        <DepositForm />
      </div>
    </div>
  );
}
