export const metadata = {
  title: "Conditions générales — Sahla",
};

export default function CguPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-14 md:px-8 md:py-20">
      <h1 className="font-serif text-4xl text-[#111110]">
        Conditions générales d’utilisation
      </h1>
      <p className="mt-2 text-xs text-[#66635E]">Dernière mise à jour : décembre 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#4F4C47]">
        <section>
          <h2 className="font-serif text-2xl text-[#111110]">1. Objet</h2>
          <p className="mt-2">
            Sahla est une plateforme de mise en relation entre particuliers au
            Maroc pour l’achat et la vente de vêtements, chaussures et
            accessoires de marque, ainsi que la recherche sur demande.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-[#111110]">
            2. Publication d’annonces
          </h2>
          <p className="mt-2">
            Chaque vendeur s’engage à proposer des articles conformes à leur
            description et à fournir trois photographies distinctes : l’article
            de face, l’étiquette de marque et taille, et l’étiquette de
            composition. Les annonces ne respectant pas ces règles peuvent être
            retirées.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-[#111110]">
            3. Transactions entre utilisateurs
          </h2>
          <p className="mt-2">
            Au lancement, les échanges et modalités de remise ou d’envoi se font
            directement entre acheteur et vendeur via WhatsApp. Sahla n’intervient
            pas dans le paiement ni dans le transport des articles.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-[#111110]">4. Signalements</h2>
          <p className="mt-2">
            Tout utilisateur peut signaler une annonce suspecte ou non conforme
            directement depuis sa page afin qu’elle soit vérifiée.
          </p>
        </section>
      </div>
    </div>
  );
}
