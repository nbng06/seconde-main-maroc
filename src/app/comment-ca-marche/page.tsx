import Link from "next/link";
import { ArrowUpRight, Camera, CheckCircle2, MessageCircle, Search, ShieldCheck, Tag } from "lucide-react";
import { Reveal } from "@/components/MotionPrimitives";

export const metadata = {
  title: "Comment ça marche — Sahla",
  description:
    "Acheter, vendre et confier une recherche sur mesure sur Sahla.",
};

const SELL_STEPS = [
  {
    icon: Camera,
    number: "1",
    title: "Prenez trois photos",
    body: "L’article de face, l’étiquette de marque et l’étiquette de composition. Ces trois photos sont demandées sur chaque annonce.",
  },
  {
    icon: Tag,
    number: "2",
    title: "Fixez votre prix",
    body: "Décrivez l’état avec précision et ajoutez les mesures si possible pour faciliter la décision de l’acheteur.",
  },
  {
    icon: MessageCircle,
    number: "3",
    title: "Échangez en direct",
    body: "Un acheteur intéressé vous contacte sur WhatsApp avec le lien de votre annonce pour convenir de la suite.",
  },
];

const BUY_STEPS = [
  {
    icon: Search,
    number: "1",
    title: "Filtrez selon vos envies",
    body: "Parcourez par rayon (Femme, Homme, Enfants), par marque, par matière, par couleur, par taille ou par budget.",
  },
  {
    icon: ShieldCheck,
    number: "2",
    title: "Consultez les détails",
    body: "Chaque fiche réunit les photos de l’article et de ses étiquettes ainsi que les informations utiles avant d’écrire.",
  },
  {
    icon: MessageCircle,
    number: "3",
    title: "Contactez le vendeur",
    body: "Un clic ouvre WhatsApp avec le message déjà prêt pour poser vos questions et organiser la remise.",
  },
];

export default function CommentCaMarchePage() {
  return (
    <div>
      {/* Hero */}
      <section className="border-b border-[#E5E2DC] bg-[#F2F0EB]/65">
        <div className="mx-auto max-w-5xl px-5 py-16 md:px-8 md:py-24">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#66635E]">
            Sahla
          </p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-normal leading-tight text-[#111110] md:text-6xl">
            Comment ça marche
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#66635E] md:text-base">
            Achetez, vendez ou confiez-nous la recherche d’une pièce précise.
            Tout est pensé pour rester simple et direct.
          </p>
        </div>
      </section>

      {/* Vendre */}
      <section className="mx-auto max-w-5xl px-5 py-16 md:px-8 md:py-20">
        <Reveal>
          <h2 className="font-serif text-3xl text-[#111110] md:text-4xl">
            Vendre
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
              Acheter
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

      {/* Sourcing */}
      <section className="mx-auto max-w-5xl px-5 py-16 md:px-8 md:py-20">
        <Reveal>
          <div className="rounded-2xl border border-[#E5E2DC] bg-white p-8 md:p-12">
            <p className="text-xs text-[#66635E]">Sur demande</p>
            <h2 className="mt-2 font-serif text-3xl text-[#111110] md:text-4xl">
              Le sourcing depuis l’Europe
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#66635E]">
              Si vous cherchez une pièce rare ou précise qui n’apparaît pas dans
              le catalogue, nous pouvons la rechercher en Europe à des tarifs
              avantageux. Décrivez simplement le modèle, la matière, la couleur,
              vos mesures ou pointure, et nous poursuivons la recherche avec
              vous sur WhatsApp.
            </p>
            <div className="mt-6">
              <Link href="/sourcing" className="btn-primary">
                Prêt à nous confier une envie ?
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Transparence */}
      <section className="border-t border-[#E5E2DC] bg-[#F2F0EB]/45">
        <div className="mx-auto max-w-5xl px-5 py-16 md:px-8 md:py-20">
          <Reveal>
            <h2 className="font-serif text-3xl text-[#111110] md:text-4xl">
              Bon à savoir
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-[#E5E2DC] bg-white p-6">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#111110]">
                  Disponible aujourd’hui
                </p>
                <ul className="mt-4 space-y-3 text-sm text-[#66635E]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#111110]" />
                    <span>3 photos obligatoires dont les étiquettes de marque et de composition.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#111110]" />
                    <span>Filtres par rayon, marque, matière, couleur, taille et budget.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#111110]" />
                    <span>Échange direct entre acheteur et vendeur via WhatsApp.</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-[#E5E2DC] bg-white p-6">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#66635E]">
                  En cours de déploiement
                </p>
                <ul className="mt-4 space-y-3 text-sm text-[#66635E]">
                  <li>• Paiement en ligne intégré.</li>
                  <li>• Solution de livraison nationale automatisée.</li>
                  <li>• Extension progressive à l’ensemble des villes du Maroc.</li>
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
