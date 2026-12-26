import { SITE_CONFIG, SITE_URL } from "@/lib/constants";
import { SERVICE_OFFERS } from "@/lib/services-data";
import { SKILL_CATEGORIES } from "@/lib/about-data";

/**
 * Données structurées Schema.org (JSON-LD) pour Google Search.
 *
 * Permet à Google de comprendre précisément :
 * - Qui vous êtes (Person : nom, alias KoniG.dev, métier, ville, réseaux sociaux `sameAs`)
 * - Votre site officiel (WebSite)
 * - Vos prestations (ProfessionalService + catalogue des 4 offres réelles)
 *
 * Aucun contenu inventé : 100 % alimenté depuis `lib/constants.ts`,
 * `lib/services-data.ts` et `lib/about-data.ts`.
 */
export default function JsonLd() {
  const knowsAbout = Array.from(
    new Set(SKILL_CATEGORIES.flatMap((category) => category.skills))
  );

  const sameAs = [
    SITE_CONFIG.github.url,
    SITE_CONFIG.linkedin.url,
    SITE_CONFIG.youtube.url,
    SITE_CONFIG.tiktok.url,
    SITE_CONFIG.facebook.url,
    SITE_CONFIG.telegram.url,
  ];

  const personId = `${SITE_URL}/#person`;
  const websiteId = `${SITE_URL}/#website`;
  const serviceId = `${SITE_URL}/#service`;

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: SITE_CONFIG.name,
        alternateName: [
          SITE_CONFIG.brand,
          "KONIGDEV",
          "konigdev",
          "Esdras Thychel Mboulouékoué",
        ],
        jobTitle: SITE_CONFIG.title,
        description:
          "Développeur Full-Stack & Solutions IA Freelance basé à Brazzaville, République du Congo. Conception de sites web modernes, applications sur mesure, automatisations n8n et agents IA.",
        url: SITE_URL,
        image: `${SITE_URL}/konigdev.png`,
        email: `mailto:${SITE_CONFIG.email}`,
        telephone: SITE_CONFIG.whatsapp.raw,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Brazzaville",
          addressCountry: "CG",
        },
        knowsAbout,
        knowsLanguage: ["fr", "en"],
        sameAs,
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: SITE_URL,
        name: SITE_CONFIG.brand,
        alternateName: [
          SITE_CONFIG.name,
          "KoniG.dev — Portfolio Développeur Full-Stack & IA",
        ],
        description:
          "Portfolio officiel d'Esdras Thychel MBOULOUKOUE (KoniG.dev), développeur full-stack et IA freelance basé à Brazzaville.",
        inLanguage: "fr-FR",
        publisher: {
          "@id": personId,
        },
      },
      {
        "@type": "ProfessionalService",
        "@id": serviceId,
        name: `${SITE_CONFIG.brand} — ${SITE_CONFIG.title}`,
        url: SITE_URL,
        image: `${SITE_URL}/og-image.png`,
        logo: `${SITE_URL}/icon.png`,
        email: SITE_CONFIG.email,
        telephone: SITE_CONFIG.whatsapp.raw,
        provider: {
          "@id": personId,
        },
        address: {
          "@type": "PostalAddress",
          addressLocality: "Brazzaville",
          addressCountry: "CG",
        },
        areaServed: [
          {
            "@type": "Country",
            name: "République du Congo",
          },
          {
            "@type": "City",
            name: "Brazzaville",
          },
          {
            "@type": "City",
            name: "Pointe-Noire",
          },
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Services KoniG.dev",
          itemListElement: SERVICE_OFFERS.map((offer) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: offer.title,
              description: offer.description,
            },
          })),
        },
        sameAs,
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
      }}
    />
  );
}
