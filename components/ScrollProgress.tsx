"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

/**
 * Hairline de progression de lecture : 3px en haut de l'écran, accent
 * charbon du thème. Retour fonctionnel (progression), lissé par un
 * ressort sauf en mouvement réduit.
 */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const reduced = useReducedMotion() ?? false;
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 40,
    mass: 0.4,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 z-[7000] h-[3px] origin-left bg-gradient-to-r from-[#3A3F46] via-[#22252A] to-[#14161A]"
      style={{ scaleX: reduced ? scrollYProgress : scaleX }}
    />
  );
}
