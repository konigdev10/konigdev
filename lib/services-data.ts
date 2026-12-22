export interface ServiceOffer {
  id: string;
  order: number;
  title: string;
  shortTitle: string;
  tagline: string;
  priceStartingAt: string;
  typicalDuration: string;
  description: string;
  technologies: string[];
}

export const SERVICE_OFFERS: ServiceOffer[] = [
  {
    id: "automatisation-ia",
    order: 1,
    title: "Automatisation et IA",
    shortTitle: "Automatisation et IA",
    tagline: "Flux de travail autonomes et assistants connectés à vos outils.",
    priceStartingAt: "À partir de 60 000 FCFA",
    typicalDuration: "1 à 2 semaines",
    description:
      "Mise en place de flux n8n, webhooks et modèles de langage pour traiter vos emails, synchroniser vos données dans Google Sheets ou Airtable, et automatiser vos tâches récurrentes sans erreurs.",
    technologies: ["n8n", "Mistral AI", "Python", "Webhooks", "PostgreSQL"],
  },
  {
    id: "presence-en-ligne",
    order: 2,
    title: "Présence en ligne",
    shortTitle: "Présence en ligne",
    tagline: "Sites vitrines rapides, soignés et lisibles sur tous les écrans.",
    priceStartingAt: "À partir de 80 000 FCFA",
    typicalDuration: "1 à 3 semaines",
    description:
      "Conception et développement de sites web professionnels pour présenter votre activité, vos réalisations et permettre à vos prospects de vous contacter directement via WhatsApp.",
    technologies: ["Next.js", "TypeScript", "Tailwind CSS", "SEO"],
  },
  {
    id: "applications-sur-mesure",
    order: 3,
    title: "Applications sur mesure",
    shortTitle: "Applications sur mesure",
    tagline: "Outils de gestion internes, portails clients et applications mobiles.",
    priceStartingAt: "À partir de 250 000 FCFA",
    typicalDuration: "3 à 6 semaines",
    description:
      "Développement de plateformes logicielles complètes pour vos opérations : portails d'administration, suivi de commandes, gestion de stock et applications mobiles Flutter pour Android et iOS.",
    technologies: ["Next.js", "Flutter", "Supabase", "PostgreSQL", "REST APIs"],
  },
  {
    id: "design",
    order: 4,
    title: "Design",
    shortTitle: "Design",
    tagline: "Maquettes d'interfaces ergonomiques, prototypes et chartes graphiques.",
    priceStartingAt: "À partir de 15 000 FCFA",
    typicalDuration: "3 à 7 jours",
    description:
      "Création de maquettes Figma prêtes pour le développement, organisation de vos parcours clients, refonte graphique d'interfaces existantes et conception de supports numériques événementiels.",
    technologies: ["Figma", "Design System", "Prototypage", "UI/UX"],
  },
];
