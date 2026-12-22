/**
 * Configuration centralisée des animations — KoniG.dev
 *
 * Modifiez simplement les valeurs ci-dessous pour ajuster rapidement
 * la sensation, les vitesses, l'intensité et l'activation des effets.
 */

export const MOTION_CONFIG = {
  /** Durées (en secondes) et courbes d'accélération */
  ease: {
    /** Courbe éditoriale signature (sortie douce et rapide) */
    editorial: "power3.out",
    /** Courbe de retour souple pour les effets magnétiques */
    magnetic: "elastic.out(1, 0.45)",
    /** Courbe linéaire pour le scrub / parallaxe */
    scrub: "none",
  },

  /** Animation d'entrée du Hero */
  hero: {
    wordDuration: 0.72,
    wordStagger: 0.045,
    subElementDuration: 0.65,
    subElementDelay: 0.22,
    portraitDuration: 0.85,
  },

  /** Révélations déclenchées au scroll (GSAP ScrollTrigger) */
  reveal: {
    duration: 0.72,
    distanceY: 26,
    stagger: 0.09,
    startTrigger: "top 86%",
  },

  /** Défilement fluide (Lenis) */
  lenis: {
    /** Inertie : plus bas = plus fluide/lent, plus haut = plus réactif (0.06 à 0.15) */
    lerp: 0.09,
    /** Multiplicateur de la vitesse de molette */
    wheelMultiplier: 0.95,
    /** Désactivé automatiquement si prefers-reduced-motion est actif */
    enabled: true,
  },

  /** Curseur personnalisé (desktop pointeur fin uniquement) */
  cursor: {
    enabled: true,
    size: 14,
    hoverScale: 2.8,
    /** Réactivité du suivi (secondes) */
    followDuration: 0.22,
    ringDuration: 0.42,
  },

  /** Orbe géométrique 3D léger (Canvas 2D) dans le Hero */
  orb: {
    enabled: true,
    /** Nombre de points sur desktop / mobile */
    pointsDesktop: 190,
    pointsMobile: 84,
    /** Vitesse de rotation automatique (rad/frame) */
    rotationSpeed: 0.0022,
    /** Couleur principale (RVB) — alignée sur --accent (#D92027) */
    accentRgb: "217, 32, 39",
    /** Couleur secondaire (RVB) — alignée sur --text-muted (#6B675C) */
    inkRgb: "107, 103, 92",
    /** Opacité maximale des lignes de connexion */
    lineAlpha: 0.16,
  },
} as const;
