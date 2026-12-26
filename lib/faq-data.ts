export interface FaqItem {
  id: string;
  order: number;
  question: string;
  answer: string;
  published: boolean;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "paiement",
    order: 1,
    question: "Quels modes de paiement acceptez-vous ?",
    answer:
      "Paiement par Mobile Money (Airtel Money, MTN MoMo), virement bancaire ou en espèces à Brazzaville. Les modalités (acompte au démarrage et solde à la livraison) sont précisées clairement dans le devis.",
    published: true,
  },
  {
    id: "maintenance",
    order: 2,
    question: "La maintenance est-elle incluse après la mise en ligne ?",
    answer:
      "Une période de vérification et de corrections post-lancement est prévue à la livraison. Ensuite, vous pouvez me solliciter ponctuellement ou convenir d'un suivi mensuel pour les mises à jour et évolutions.",
    published: true,
  },
  {
    id: "hebergement",
    order: 3,
    question: "Comment fonctionnent l'hébergement et le nom de domaine ?",
    answer:
      "Je vous accompagne pour choisir et enregistrer votre nom de domaine à votre nom, puis je configure un hébergement rapide et sécurisé (Cloudflare ou Vercel) avec HTTPS inclus.",
    published: true,
  },
  {
    id: "delais",
    order: 4,
    question: "Combien de temps faut-il pour livrer un projet ?",
    answer:
      "Comptez en moyenne 3 à 7 jours pour une maquette Design, 1 à 2 semaines pour une automatisation IA, 1 à 3 semaines pour un site vitrine, et 3 à 6 semaines pour une application sur mesure.",
    published: true,
  },
];
