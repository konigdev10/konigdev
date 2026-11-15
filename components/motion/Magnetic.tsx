"use client";

import { motion } from "framer-motion";
import { useMagnetic } from "@/components/useMagnetic";

type MagneticProps = {
  children: React.ReactNode;
  className?: string;
};

/**
 * Enveloppe magnétique : l'élément suit doucement le curseur dans un
 * rayon restreint puis revient avec un ressort. Respecte nativement
 * `prefers-reduced-motion` et `pointer: fine` (voir useMagnetic).
 */
export default function Magnetic({ children, className }: MagneticProps) {
  const { ref, style } = useMagnetic<HTMLSpanElement>();

  return (
    <motion.span
      ref={ref}
      style={style}
      data-cursor="magnetic"
      className={className ?? "inline-block"}
    >
      {children}
    </motion.span>
  );
}
