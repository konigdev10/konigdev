"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MOTION_CONFIG } from "@/lib/motion-config";

gsap.registerPlugin(ScrollTrigger);

type RevealProps = Readonly<{
  children: ReactNode;
  className?: string;
  /** Décalage vertical initial (px) */
  y?: number;
  /** Délai avant le démarrage (secondes) */
  delay?: number;
  /** Durée de la transition (secondes) */
  duration?: number;
  /** Si true, anime les enfants directs en cascade (stagger) */
  stagger?: boolean;
  /** Espacement entre chaque enfant en cascade (secondes) */
  staggerStep?: number;
}>;

/**
 * Révélation fluide au scroll propulsée par GSAP ScrollTrigger.
 *
 * - Amélioration progressive : le HTML SSR reste visible sans JS.
 * - Respecte strictement `prefers-reduced-motion: reduce`.
 * - Supporte le mode `stagger` pour échelonner les grilles de cartes
 *   (Services, Réalisations, Compétences).
 * - Utilise `gsap.context()` pour un nettoyage propre sous React 18 Strict Mode.
 */
export default function Reveal({
  children,
  className,
  y = MOTION_CONFIG.reveal.distanceY,
  delay = 0,
  duration = MOTION_CONFIG.reveal.duration,
  stagger = false,
  staggerStep = MOTION_CONFIG.reveal.stagger,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = gsap.context(() => {
      const targets = stagger
        ? (Array.from(el.children) as HTMLElement[])
        : el;

      if (stagger && Array.isArray(targets) && targets.length === 0) return;

      gsap.fromTo(
        targets,
        {
          opacity: 0,
          y,
        },
        {
          opacity: 1,
          y: 0,
          duration,
          delay,
          ease: MOTION_CONFIG.ease.editorial,
          stagger: stagger ? staggerStep : 0,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: MOTION_CONFIG.reveal.startTrigger,
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [delay, duration, stagger, staggerStep, y]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
