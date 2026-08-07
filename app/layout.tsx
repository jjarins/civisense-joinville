import type { Metadata, Viewport } from "next";
import { Fira_Code, Libre_Bodoni, Public_Sans } from "next/font/google";
import Script from "next/script";
import type { ReactNode } from "react";

import "leaflet/dist/leaflet.css";
import "./globals.css";

import { AppProviders } from "@/providers/AppProviders";
import { getSiteUrl } from "@/lib/site-url";

const publicSans = Public_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-public-sans",
  display: "swap",
});

const libreBodoni = Libre_Bodoni({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-libre-bodoni",
  display: "swap",
});

const firaCode = Fira_Code({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-fira-code",
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "CiviSense Joinville | Ocorrências urbanas em um só mapa",
    template: "%s | CiviSense Joinville",
  },
  description:
    "Plataforma colaborativa para registrar, visualizar e acompanhar ocorrências urbanas e climáticas em Joinville.",
  applicationName: "CiviSense Joinville",
  keywords: [
    "Joinville",
    "ocorrências urbanas",
    "alagamentos",
    "mobilidade urbana",
    "mapa colaborativo",
  ],
  authors: [{ name: "João Pedro Budal Arins" }],
  creator: "João Pedro Budal Arins",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: siteUrl,
    siteName: "CiviSense Joinville",
    title: "CiviSense Joinville | A cidade em um só mapa",
    description:
      "Registre problemas urbanos e acompanhe áreas de atenção em Joinville.",
  },
  twitter: {
    card: "summary_large_image",
    title: "CiviSense Joinville | A cidade em um só mapa",
    description:
      "Registre problemas urbanos e acompanhe áreas de atenção em Joinville.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  alternates: { canonical: siteUrl },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
  ],
};

const themeScript = `
  (function () {
    try {
      var stored = localStorage.getItem("civisense-theme");
      var theme = stored === "dark" || stored === "light"
        ? stored
        : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      document.documentElement.dataset.theme = theme;
    } catch (_) {
      document.documentElement.dataset.theme = "light";
    }
  })();
`;

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "CiviSense Joinville",
  description:
    "Plataforma colaborativa para registrar e acompanhar ocorrências urbanas e climáticas em Joinville.",
  applicationCategory: "CivicApplication",
  operatingSystem: "Web",
  url: siteUrl.toString(),
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "BRL",
  },
  author: {
    "@type": "Person",
    name: "João Pedro Budal Arins",
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="pt-BR"
      className={`${publicSans.variable} ${libreBodoni.variable} ${firaCode.variable}`}
      suppressHydrationWarning
    >
      <body>
        <Script id="theme-init" strategy="beforeInteractive">
          {themeScript}
        </Script>
        <Script
          id="structured-data"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
