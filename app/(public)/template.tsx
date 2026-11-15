"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { usePageTransition } from "@/components/transition/TransitionProvider";

/**
 * Gabarit monté à chaque navigation : le contenu de la nouvelle page
 * monte depuis le bas pendant que les panneaux du rideau se lèvent.
 * Sur chargement direct (phase "idle"), l'entrée se joue au montage.
 */
const pageVariants: Variants = {
  hidden: { opacity: 0, y: 26 },
  visible: (reduced: boolean) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: reduced ? 0 : 0.7,
      delay: reduced ? 0 : 0.06,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  }),
};

export default function Template({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const reduced = useReducedMotion() ?? false;
  const { phase } = usePageTransition();

  return (
    <motion.div
      initial="hidden"
      custom={reduced}
      variants={pageVariants}
      animate={phase === "covering" ? "hidden" : "visible"}
    >
      {children}
    </motion.div>
  );
}
