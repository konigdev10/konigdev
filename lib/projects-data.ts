export type ProjectCategory =
  | "Site web"
  | "Application web"
  | "Application mobile"
  | "Automatisation IA"
  | "Graphisme";

export type ProjectStatus = "En ligne" | "En cours" | "Étude de cas";

export interface Project {
  slug: string;
  nom: string;
  categorie: ProjectCategory;
  annee?: string;
  statut: ProjectStatus;
  role: string;
  resume: string;
  outils: string[];
  resultat?: string;
  image?: string;
  lien?: string;
}

export const PROJECTS: Project[] = [
  {
    slug: "le-viceto",
    nom: "Le Viceto",
    categorie: "Site web",
    annee: "2026",
    statut: "En ligne",
    role: "Conception UI/UX, développement full-stack et intégration WhatsApp",
    resume:
      "Vitrine numérique et parcours de commande complet pour un restaurant de Brazzaville. Menu interactif avec ardoise du jour dynamique, panier client et bon de commande transmis instantanément sur WhatsApp. Adresse : Rue Mbochi, au-dessus de la pharmacie, Imm. INAYE.",
    outils: ["Next.js 14", "TypeScript", "Tailwind CSS", "Vercel"],
    resultat:
      "Commande en ligne opérationnelle depuis le lancement — menu, panier et validation WhatsApp sans friction, accessible sur mobile et desktop.",
    image: "/viceto.png",
    lien: "https://viceto.vercel.app/",
  },
  {
    slug: "neodomotique-congo",
    nom: "Neodomotique Congo",
    categorie: "Site web",
    statut: "En ligne",
    role: "Conception UI/UX, développement front-end et tunnel de devis WhatsApp",
    resume:
      "Site vitrine d'une agence de domotique qui équipe des logements à Brazzaville et Pointe-Noire : éclairage intelligent, commande vocale, automatisation sur mesure. Chaque action du visiteur — choisir un pack, demander une information, lancer un devis — ouvre WhatsApp avec un message déjà rédigé, pour que la conversation démarre sans formulaire. Interface sombre rehaussée de doré, assistant intégré et parcours de devis en étapes.",
    outils: ["Next.js", "Tailwind CSS", "WhatsApp (wa.me)", "Vercel"],
    image: "/neodomotique.png",
    lien: "https://neodomotique-congo.vercel.app/",
  },
];
