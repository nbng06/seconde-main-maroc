const DEFAULT_WHATSAPP =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/[^0-9]/g, "") ||
  "212600000000";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://nbng06.github.io/seconde-main-maroc";

export function normalizePhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, "");
  return digits.length >= 8 ? digits : DEFAULT_WHATSAPP;
}

export function buildListingWhatsAppUrl(params: {
  sellerPhone?: string;
  listingId: string;
  title: string;
  brand: string;
  priceMad: number;
  city: string;
}): string {
  const phone = normalizePhoneForWhatsApp(params.sellerPhone || DEFAULT_WHATSAPP);
  const url = `${SITE_URL}/annonces/${params.listingId}`;
  const message = [
    `Bonjour,`,
    `Je suis intéressé(e) par votre pièce sur Sahla :`,
    `• ${params.brand} — ${params.title}`,
    `• Prix affiché : ${params.priceMad} MAD (${params.city})`,
    `• Lien : ${url}`,
    `Est-elle toujours disponible ?`,
  ].join("\n");

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildSourcingWhatsAppUrl(params: {
  fullName: string;
  city: string;
  department: "homme" | "femme" | "enfants";
  brandName: string;
  pieceDescription: string;
  material: string;
  sizeLabel: string;
  budgetMad: number;
  notes?: string;
}): string {
  const deptLabel =
    params.department === "homme"
      ? "Homme"
      : params.department === "enfants"
        ? "Enfants"
        : "Femme";
  const lines = [
    `Bonjour Sahla — Demande de sourcing sur mesure`,
    `• Nom : ${params.fullName} (${params.city})`,
    `• Rayon : ${deptLabel}`,
    `• Marque recherchée : ${params.brandName}`,
    `• Pièce : ${params.pieceDescription}`,
    `• Matière souhaitée : ${params.material}`,
    `• Taille : ${params.sizeLabel}`,
    `• Budget maximum : ${params.budgetMad} MAD`,
  ];
  if (params.notes?.trim()) {
    lines.push(`• Précisions : ${params.notes.trim()}`);
  }
  return `https://wa.me/${DEFAULT_WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`;
}
