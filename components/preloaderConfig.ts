export const PRELOADER_DURATION_MS = 1700;

/**
 * Durée totale de la sortie en cascade : le panneau le plus lent part à
 * 0.08 + 5 × 0.055 s et glisse pendant 0.72 s.
 */
export const PRELOADER_EXIT_DURATION_SECONDS = 1.08;
export const PRELOADER_REDUCED_EXIT_SECONDS = 0.18;

/** Messages d'état affichés sous la barre de progression, par palier. */
export const PRELOADER_STAGES = [
  "Initialisation du terminal",
  "Vérification des systèmes",
  "Chargement des modules IA",
  "Connexion sécurisée établie",
  "Initialisation terminée",
];
