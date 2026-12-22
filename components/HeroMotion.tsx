"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MOTION_CONFIG } from "@/lib/motion-config";

gsap.registerPlugin(ScrollTrigger);

/**
 * Révélation du titre du Hero mot par mot avec masque de découpe (`overflow-hidden`).
 * Garde le texte sémantique exact pour le SEO et les lecteurs d'écran.
 */
export function HeroSplitTitle({
  text,
  id,
  className,
}: Readonly<{ text: string; id: string; className?: string }>) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const words = el.querySelectorAll("[data-hero-word]");
      gsap.fromTo(
        words,
        { yPercent: 112, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: MOTION_CONFIG.hero.wordDuration,
          stagger: MOTION_CONFIG.hero.wordStagger,
          ease: MOTION_CONFIG.ease.editorial,
          clearProps: "transform,opacity",
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  const words = text.split(" ");

  return (
    <h1 id={id} ref={ref} className={className}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="inline-block overflow-hidden align-bottom pb-[0.06em]"
        >
          <span data-hero-word className="inline-block will-change-transform">
            {word}
            {index < words.length - 1 ? "\u00A0" : ""}
          </span>
        </span>
      ))}
    </h1>
  );
}

/**
 * Conteneur animé pour l'apparition échelonnée des sous-éléments du Hero
 * (localisation, sous-titre, description, boutons CTA).
 */
export function HeroFadeGroup({
  children,
  className,
  delay = MOTION_CONFIG.hero.subElementDelay,
}: Readonly<{ children: ReactNode; className?: string; delay?: number }>) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: MOTION_CONFIG.hero.subElementDuration,
          delay,
          ease: MOTION_CONFIG.ease.editorial,
          clearProps: "transform,opacity",
        }
      );
    }, el);

    return () => ctx.revert();
  }, [delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * Conteneur du portrait du Hero : entrée douce + parallaxe subtile au scroll.
 */
export function HeroParallaxFrame({
  children,
  className,
}: Readonly<{ children: ReactNode; className?: string }>) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: 24, opacity: 0, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: MOTION_CONFIG.hero.portraitDuration,
          delay: 0.14,
          ease: MOTION_CONFIG.ease.editorial,
          clearProps: "opacity",
        }
      );

      gsap.to(el, {
        y: -28,
        ease: MOTION_CONFIG.ease.scrub,
        scrollTrigger: {
          trigger: "#accueil",
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
