"use client";

import { ArrowUp, ArrowUpRight, Mail } from "lucide-react";
import SocialLinks from "@/components/SocialLinks";
import { SITE_CONFIG } from "@/lib/constants";

/**
 * Footer sombre inspiré d'aquidev.com :
 * - Badge circulaire orange `↗ Écrire` chevauchant la jonction avec la section Contact.
 * - Bandeau supérieur d'icônes circulaires + bouton retour en haut `↑`.
 * - Wordmark géant `KoniG.dev` pleine largeur avec animation de lettres au survol.
 */
export default function Footer() {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative w-full bg-ink text-white">
      {/* Badge circulaire rouge chevauchant la ligne de séparation */}
      <a
        href={SITE_CONFIG.whatsapp.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Démarrer une conversation sur WhatsApp (nouvel onglet)"
        className="group absolute -top-14 right-6 z-20 flex h-28 w-28 flex-col items-center justify-center rounded-full bg-accent text-white shadow-[0_20px_44px_-12px_rgba(217,32,39,0.55)] transition-transform duration-300 hover:scale-105 hover:bg-accent-dark active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4 sm:-top-16 sm:right-12 sm:h-32 sm:w-32"
      >
        <ArrowUpRight
          className="h-6 w-6 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
        <span className="mt-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em]">
          Écrire
        </span>
      </a>

      <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-20 sm:px-6 sm:pt-24">
        {/* Ligne d'actions et réseaux sociaux + retour en haut */}
        <div className="flex flex-wrap items-center justify-between gap-6 border-b border-white/10 pb-8">
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${SITE_CONFIG.email}`}
              aria-label={`Envoyer un email à ${SITE_CONFIG.email}`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/85 transition-colors hover:border-accent hover:bg-accent hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
            </a>

            <div className="[&_a]:border-white/15 [&_a]:bg-transparent [&_a]:text-white/85 [&_a:hover]:border-accent [&_a:hover]:bg-accent [&_a:hover]:text-white">
              <SocialLinks variant="icon" />
            </div>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Remonter en haut de la page"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/85 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Wordmark géant pleine largeur */}
        <div className="py-10 sm:py-14">
          <p
            data-playful-wordmark
            tabIndex={0}
            className="inline-flex cursor-default select-none font-display text-[clamp(3.2rem,14vw,10.5rem)] font-extrabold leading-[0.88] tracking-[-0.045em] text-white/95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-4"
          >
            <span className="sr-only">{SITE_CONFIG.brand}</span>
            <span aria-hidden="true" className="inline-flex">
              {SITE_CONFIG.brand.split("").map((char, index) => (
                <span
                  key={`${char}-${index}`}
                  className="wordmark-letter inline-block"
                >
                  {char}
                </span>
              ))}
            </span>
          </p>
        </div>

        {/* Copyright */}
        <div className="flex flex-col gap-2 border-t border-white/10 pt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {currentYear} {SITE_CONFIG.brand} — Tous droits réservés.
          </p>
          <p>
            {SITE_CONFIG.location} · {SITE_CONFIG.timezone}
          </p>
        </div>
      </div>
    </footer>
  );
}
