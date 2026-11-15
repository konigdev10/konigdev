"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  /** Décalage avant l'apparition (utile pour un stagger manuel). */
  delay?: number;
  /** Distance parcourue à la montée. */
  y?: number;
};

/**
 * Révélation générique à l'entrée dans le viewport : fondu + montée.
 * Utilisable depuis les composants serveur pour animer un bloc existant
 * sans le convertir en composant client.
 */
export default function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
}: RevealProps) {
  const reduced = useReducedMotion() ?? false;

  return (
    <motion.div
      className={className}
      initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{
        duration: reduced ? 0 : 0.75,
        delay: reduced ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}
