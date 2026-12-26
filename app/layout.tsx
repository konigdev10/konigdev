import type { Metadata } from "next";
import {
  Plus_Jakarta_Sans,
  JetBrains_Mono,
  Bricolage_Grotesque,
  Instrument_Serif,
} from "next/font/google";
import JsonLd from "@/components/JsonLd";
import { SITE_CONFIG, SITE_URL } from "@/lib/constants";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_CONFIG.brand} — ${SITE_CONFIG.name} | ${SITE_CONFIG.title}`,
    template: `%s | ${SITE_CONFIG.brand}`,
  },
  description:
    "Portfolio d'Esdras Thychel MBOULOUKOUE (KoniG.dev), développeur full-stack et IA freelance basé à Brazzaville, République du Congo. Sites web modernes, applications sur mesure, automatisations n8n et agents IA.",
  applicationName: SITE_CONFIG.brand,
  authors: [{ name: SITE_CONFIG.name, url: SITE_URL }],
  creator: SITE_CONFIG.name,
  publisher: SITE_CONFIG.brand,
  keywords: [
    "KoniG.dev",
    "konigdev",
    "Esdras Thychel MBOULOUKOUE",
    "Esdras Thychel Mboulouékoué",
    "développeur full-stack Brazzaville",
    "développeur web Congo",
    "développeur IA freelance",
    "création site web Brazzaville",
    "application mobile Flutter Congo",
    "automatisation n8n",
    "Next.js TypeScript freelance",
  ],
  alternates: {
    canonical: "/",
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
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32" },
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon-16x16.png", type: "image/png", sizes: "16x16" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
      { url: "/favicon.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    title: `${SITE_CONFIG.brand} — ${SITE_CONFIG.name} | ${SITE_CONFIG.title}`,
    description:
      "Applications web modernes, agents IA, automatisations n8n et solutions logicielles sur-mesure à Brazzaville et à distance.",
    url: SITE_URL,
    siteName: SITE_CONFIG.brand,
    locale: "fr_FR",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: `${SITE_CONFIG.brand} — ${SITE_CONFIG.title}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_CONFIG.brand} — ${SITE_CONFIG.name}`,
    description:
      "Applications web modernes, agents IA et architectures logicielles sur-mesure pour fondateurs et équipes.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${jakarta.variable} ${mono.variable} ${bricolage.variable} ${instrumentSerif.variable}`}
    >
      <body className="bg-background text-on-surface font-sans antialiased selection:bg-accent selection:text-white">
        <JsonLd />
        {children}
      </body>
    </html>
  );
}
