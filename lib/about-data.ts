export interface IdentityDetail {
  label: string;
  value: string;
}

export interface SkillCategory {
  title: string;
  skills: string[];
}

export const IDENTITY_DETAILS: IdentityDetail[] = [
  { label: "Nom complet", value: "Esdras Thychel Mboulouékoué" },
  { label: "Nom professionnel", value: "KoniG.dev" },
  { label: "Localisation", value: "Brazzaville, République du Congo" },
  { label: "Statut", value: "Développeur indépendant (Freelance)" },
  { label: "Disponibilité", value: "Ouvert aux nouveaux projets" },
  { label: "Langues", value: "Français (langue maternelle), Anglais (technique)" },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    title: "Web & Front-end",
    skills: ["Next.js 14", "TypeScript", "React", "Tailwind CSS", "HTML5 / CSS3"],
  },
  {
    title: "Mobile",
    skills: ["Flutter", "Dart", "Android", "iOS"],
  },
  {
    title: "Backend & Données",
    skills: ["Supabase", "PostgreSQL", "Node.js", "REST APIs", "Bases relationnelles"],
  },
  {
    title: "IA & Automatisation",
    skills: ["n8n", "Mistral AI", "OpenAI", "Python", "RAG & Agents autonomes"],
  },
  {
    title: "Outils de travail",
    skills: ["Figma", "Git", "GitHub", "Docker", "Linux"],
  },
];
