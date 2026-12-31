import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SmoothScroll } from "@/components/SmoothScroll";
import { AuthProvider } from "@/components/AuthProvider";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
      "https://nbng06.github.io/seconde-main-maroc"
  ),
  title: "Sahla — Seconde main, seconde vie",
  description:
    "Vêtements de marque et belles matières au Maroc, avec sourcing sur demande depuis l’Europe. Chaque annonce inclut les photos des étiquettes de marque et de composition.",
  keywords: [
    "seconde main Maroc",
    "vêtements de marque Maroc",
    "friperie de marque Maroc",
    "lbal de marque",
    "hwayej marka",
    "sourcing Europe Maroc",
    "Sahla",
  ],
  openGraph: {
    type: "website",
    locale: "fr_MA",
    siteName: "Sahla",
    title: "Sahla — Seconde main, seconde vie",
    description:
      "Vêtements de marque et belles matières au Maroc, avec sourcing sur demande depuis l’Europe.",
    images: [
      {
        url: "/images/sourcing-pal-zileri.jpg",
        width: 900,
        height: 1200,
        alt: "Sahla — Seconde main de marque au Maroc",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sahla — Seconde main, seconde vie",
    description:
      "Vêtements de marque et belles matières au Maroc, avec sourcing sur demande depuis l’Europe.",
    images: ["/images/sourcing-pal-zileri.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Inter:wght@400;500;600&family=Playfair+Display:ital,wght@0,500;0,600;1,500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#111110] antialiased">
        <AuthProvider>
          <SmoothScroll>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </SmoothScroll>
        </AuthProvider>
      </body>
    </html>
  );
}
