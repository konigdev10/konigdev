"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MOTION_CONFIG } from "@/lib/motion-config";

gsap.registerPlugin(ScrollTrigger);

/**
 * Fournisseur de défilement fluide (Lenis) synchronisé avec GSAP ScrollTrigger.
 *
 * - Respecte strictement `prefers-reduced-motion: reduce` (revient au scroll natif).
 * - Gère les clics sur les ancres internes (#services, #realisations, etc.)
 *   en compensant la hauteur du Header sticky.
 * - Nettoie intégralement les écouteurs et le ticker au démontage.
 */
export default function SmoothScrollProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  useEffect(() => {
    if (!MOTION_CONFIG.lenis.enabled) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      lerp: MOTION_CONFIG.lenis.lerp,
      wheelMultiplier: MOTION_CONFIG.lenis.wheelMultiplier,
      smoothWheel: true,
      touchMultiplier: 1.2,
    });

    // Synchronise ScrollTrigger sur chaque tick de Lenis
    lenis.on("scroll", ScrollTrigger.update);

    // Utilise le ticker interne de GSAP pour un seul requestAnimationFrame global (60 fps)
    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    // Navigation fluide sur les liens d'ancre (#section)
    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;

      const destination = document.querySelector<HTMLElement>(href);
      if (!destination) return;

      event.preventDefault();
      const header = document.querySelector<HTMLElement>("header");
      const offset = header ? -(header.offsetHeight + 12) : -72;

      lenis.scrollTo(destination, {
        offset,
        duration: 1.05,
        easing: (t) => 1 - Math.pow(1 - t, 4),
      });

      // Met à jour l'ancre dans l'URL sans saut brusque
      window.history.pushState(null, "", href);
    };

    document.addEventListener("click", handleAnchorClick);

    return () => {
      document.removeEventListener("click", handleAnchorClick);
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
