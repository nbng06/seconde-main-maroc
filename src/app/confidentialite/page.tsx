export const metadata = {
  title: "Politique de confidentialité — Sahla",
};

export default function ConfidentialitePage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-14 md:px-8 md:py-20">
      <h1 className="font-serif text-4xl text-[#111110]">
        Politique de confidentialité
      </h1>
      <p className="mt-2 text-xs text-[#66635E]">Dernière mise à jour : décembre 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#4F4C47]">
        <section>
          <h2 className="font-serif text-2xl text-[#111110]">
            1. Données collectées
          </h2>
          <p className="mt-2">
            Nous collectons uniquement les informations nécessaires au
            fonctionnement du service : nom affiché, ville, adresse e-mail,
            numéro WhatsApp (pour la mise en relation ou la liste d’attente) et
            détails des annonces ou demandes de recherche soumises.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-[#111110]">
            2. Stockage local (favoris)
          </h2>
          <p className="mt-2">
            Vos articles favoris sont actuellement enregistrés localement dans
            votre navigateur (`localStorage`) afin de rester disponibles lors de
            vos prochaines visites.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-[#111110]">
            3. Utilisation et partage
          </h2>
          <p className="mt-2">
            Vos coordonnées ne sont jamais vendues à des tiers. Elles servent
            uniquement à permettre la mise en relation entre acheteurs et
            vendeurs ou le suivi de votre demande de sourcing.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-[#111110]">
            4. Suppression des données
          </h2>
          <p className="mt-2">
            Vous pouvez demander la modification ou la suppression de vos
            données et de vos annonces à tout moment depuis votre espace compte
            ou via notre contact WhatsApp.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-[#111110]">
            5. Protection des données (Loi 09-08)
          </h2>
          <p className="mt-2">
            Conformément à la loi n° 09-08 relative à la protection des
            personnes physiques à l’égard du traitement des données à caractère
            personnel au Maroc, vous disposez d’un droit d’accès, de
            rectification et d’opposition sur les données vous concernant.
          </p>
        </section>
      </div>
    </div>
  );
}
