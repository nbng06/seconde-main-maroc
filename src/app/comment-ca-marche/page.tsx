import Link from "next/link";
import { ArrowUpRight, Camera, CheckCircle2, MessageCircle, Search, ShieldCheck, Tag } from "lucide-react";
import { Reveal } from "@/components/MotionPrimitives";

export const metadata = {
  title: "Comment ça marche — Sahla",
  description:
    "Acheter, vendre et demander un sourcing sur mesure sur Sahla. Simple, direct, et sans fausse promesse.",
};

const SELL_STEPS = [
  {
    icon: Camera,
    number: "1",
    title: "Photographie avec preuve",
    body: "Prends trois photos nettes : la pièce de face, l’étiquette de marque/taille et l’étiquette de composition. Sans ces trois photos, l’annonce ne peut pas être publiée.",
  },
  {
    icon: Tag,
    number: "2",
    title: "Fixe ton prix en dirhams",
    body: "Décris honnêtement l’état et indique les mesures si possible. Pas de publicité ni de frais cachés au lancement.",
  },
  {
    icon: MessageCircle,
    number: "3",
    title: "Échange en direct",
    body: "Un acheteur de Casablanca ou Rabat te contacte sur WhatsApp avec le lien de l’annonce. Vous vous organisez ensemble pour la remise en main propre.",
  },
];

const BUY_STEPS = [
  {
    icon: Search,
    number: "1",
    title: "Trouve ce que tu cherches",
    body: "Filtre par rayon (Femme, Homme, Enfants), par marque, par matière noble, par taille ou par budget en dirhams.",
  },
  {
    icon: ShieldCheck,
    number: "2",
    title: "Vérifie les étiquettes",
    body: "Chaque fiche affiche la marque et la composition en photo pour éviter les mauvaises surprises et les matières trompeuses.",
  },
  {
    icon: MessageCircle,
    number: "3",
    title: "Écris au vendeur",
    body: "Un clic ouvre WhatsApp avec le message déjà prêt. Pose tes questions et conviens du lieu de rencontre à Casablanca ou Rabat.",
  },
];

export default function CommentCaMarchePage() {
  return (
    <div>
      {/* Hero */}
      <section className="border-b border-[#E5E2DC] bg-[#F2F0EB]/65">
        <div className="mx-auto max-w-5xl px-5 py-16 md:px-8 md:py-24">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#66635E]">
            Sahla · Guide simple
          </p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-normal leading-tight text-[#111110] md:text-6xl">
            Comment ça marche
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#66635E] md:text-base">
            On a voulu faire simple, propre et transparent. Pas de bazar, pas de
            publicité : juste des vêtements de marque authentiques entre gens
            sérieux au Maroc.
          </p>
        </div>
      </section>

      {/* Vendre */}
      <section className="mx-auto max-w-5xl px-5 py-16 md:px-8 md:py-20">
        <Reveal>
          <h2 className="font-serif text-3xl text-[#111110] md:text-4xl">
            Vendre, simplement
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {SELL_STEPS.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-[#E5E2DC] bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <step.icon className="h-5 w-5 text-[#7A5C3E]" strokeWidth={1.6} />
                  <span className="font-serif text-2xl text-[#C9C4BA]">
                    0{step.number}
                  </span>
                </div>
                <h3 className="mt-5 font-serif text-2xl text-[#111110]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#66635E]">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-8">
            <Link href="/deposer" className="btn-primary">
              Commencer à vendre
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Reveal>
      </section>

      {/* Acheter */}
      <section className="border-y border-[#E5E2DC] bg-[#F2F0EB]/45">
        <div className="mx-auto max-w-5xl px-5 py-16 md:px-8 md:py-20">
          <Reveal>
            <h2 className="font-serif text-3xl text-[#111110] md:text-4xl">
              Acheter sans stress
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {BUY_STEPS.map((step) => (
                <div
                  key={step.number}
                  className="rounded-2xl border border-[#E5E2DC] bg-white p-6"
                >
                  <div className="flex items-center justify-between">
                    <step.icon className="h-5 w-5 text-[#7A5C3E]" strokeWidth={1.6} />
                    <span className="font-serif text-2xl text-[#C9C4BA]">
                      0{step.number}
                    </span>
                  </div>
                  <h3 className="mt-5 font-serif text-2xl text-[#111110]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#66635E]">
                    {step.body}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-8">
              <Link href="/catalogue" className="btn-secondary">
                Explorer le catalogue
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Sourcing sur demande */}
      <section className="mx-auto max-w-5xl px-5 py-16 md:px-8 md:py-20">
        <Reveal>
          <div className="rounded-2xl border border-[#E5E2DC] bg-white p-8 md:p-12">
            <p className="text-xs text-[#66635E]">Sur demande</p>
            <h2 className="mt-2 font-serif text-3xl text-[#111110] md:text-4xl">
              Le sourcing sur mesure
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#66635E]">
              Tu cherches une marque, une matière ou une taille précise qui n’est
              pas encore dans le catalogue ? Envoie ta demande via le formulaire
              (marque, pièce, taille, budget). On fait des recherches pour toi et
              on revient vers toi sur WhatsApp uniquement si on a une piste
              sérieuse.
            </p>
            <div className="mt-6">
              <Link href="/sourcing" className="btn-primary">
                Faire une demande de sourcing
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Honnêteté & transparence */}
      <section className="border-t border-[#E5E2DC] bg-[#F2F0EB]/45">
        <div className="mx-auto max-w-5xl px-5 py-16 md:px-8 md:py-20">
          <Reveal>
            <h2 className="font-serif text-3xl text-[#111110] md:text-4xl">
              Ce qu’on garantit (et ce qu’on ne fait pas encore)
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-[#E5E2DC] bg-white p-6">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#111110]">
                  Aujourd’hui sur Sahla
                </p>
                <ul className="mt-4 space-y-3 text-sm text-[#66635E]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#111110]" />
                    <span>Zéro publicité et une interface claire.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#111110]" />
                    <span>3 photos obligatoires dont la marque et la composition.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#111110]" />
                    <span>Contact direct entre acheteur et vendeur via WhatsApp.</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-[#E5E2DC] bg-white p-6">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#66635E]">
                  Pas encore disponible au lancement
                </p>
                <ul className="mt-4 space-y-3 text-sm text-[#66635E]">
                  <li>• Paiement en ligne intégré ni séquestre bancaire.</li>
                  <li>• Expédition automatique dans tout le Maroc (remise en main propre à Casablanca et Rabat).</li>
                  <li>• Authentification physique en laboratoire : la vérification repose sur les photos d’étiquettes et le contrôle en main propre avant paiement.</li>
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CTA final */}
      <section className="bg-[#111110] text-[#FAF9F6]">
        <div className="mx-auto max-w-4xl px-5 py-20 text-center md:px-8">
          <h2 className="font-serif text-4xl font-normal md:text-5xl">
            Prêt à essayer ?
          </h2>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/catalogue"
              className="rounded-full border border-[#FAF9F6]/40 px-7 py-3 text-xs font-medium text-[#FAF9F6] hover:border-[#FAF9F6]"
            >
              Commencer à acheter
            </Link>
            <Link
              href="/deposer"
              className="rounded-full bg-[#FAF9F6] px-7 py-3 text-xs font-medium text-[#111110]"
            >
              Commencer à vendre
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
