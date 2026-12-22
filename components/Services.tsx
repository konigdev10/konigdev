"use client";

import { useState } from "react";
import { ArrowUpRight, Bot, Code2, Globe, Palette } from "lucide-react";
import Reveal from "@/components/Reveal";
import { SERVICE_OFFERS } from "@/lib/services-data";
import { SITE_CONFIG } from "@/lib/constants";

function ServiceIcon({ id }: Readonly<{ id: string }>) {
  switch (id) {
    case "automatisation-ia":
      return <Bot className="h-5 w-5" aria-hidden="true" />;
    case "presence-en-ligne":
      return <Globe className="h-5 w-5" aria-hidden="true" />;
    case "applications-sur-mesure":
      return <Code2 className="h-5 w-5" aria-hidden="true" />;
    default:
      return <Palette className="h-5 w-5" aria-hidden="true" />;
  }
}

/**
 * Section Services inspirée du feuillet orange arrondi chevauchant la section précédente.
 * Permet au visiteur de sélectionner son besoin via une grille 2×2 tactile
 * et d'ouvrir directement WhatsApp avec un message pré-rempli.
 */
export default function Services() {
  const offers = [...SERVICE_OFFERS].sort((a, b) => a.order - b.order);
  const [selectedId, setSelectedId] = useState<string>(offers[0]?.id ?? "");

  const selectedOffer =
    offers.find((offer) => offer.id === selectedId) ?? offers[0];

  const whatsappMessage = encodeURIComponent(
    `Bonjour Esdras, je souhaite discuter d'un projet : ${selectedOffer.title} (${selectedOffer.priceStartingAt}).`
  );
  const whatsappUrl = `https://wa.me/${SITE_CONFIG.whatsapp.raw.replace(
    /\D/g,
    ""
  )}?text=${whatsappMessage}`;

  return (
    <section
      id="services"
      aria-labelledby="services-title"
      className="relative z-10 -mt-2 w-full rounded-t-[32px] bg-accent text-white shadow-[0_-18px_48px_-24px_rgba(14,13,11,0.22)] md:-mt-4"
    >
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-12">
        {/* Colonne gauche : titre éditorial + détail dynamique */}
        <div className="min-w-0 lg:col-span-5">
          <Reveal>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white/85">
              Services
            </p>
            <h2
              id="services-title"
              className="mt-4 font-display text-[clamp(2.2rem,4vw,3.5rem)] font-bold leading-[1.02] tracking-[-0.03em] text-white"
            >
              Et votre{" "}
              <span className="relative inline-block font-serif font-normal italic">
                projet ?
                <svg
                  viewBox="0 0 180 14"
                  fill="none"
                  aria-hidden="true"
                  className="absolute -bottom-1 left-0 w-full text-ink/55"
                >
                  <path
                    d="M2 9.5C38 2.5 88 12.5 128 5.5C150 2 166 7 178 4.5"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-white/90">
              Sélectionnez le besoin qui correspond le mieux à votre objectif
              pour voir le détail et démarrer la discussion sur WhatsApp.
            </p>
          </Reveal>

          {selectedOffer ? (
            <Reveal delay={0.1} className="mt-8">
              <div className="rounded-2xl border border-white/25 bg-ink/15 p-5 backdrop-blur-sm">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white/85">
                  {selectedOffer.priceStartingAt} · {selectedOffer.typicalDuration}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-white">
                  {selectedOffer.description}
                </p>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {selectedOffer.technologies.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-white"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold text-white transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
                >
                  <span>Discuter de « {selectedOffer.shortTitle} »</span>
                  <ArrowUpRight className="h-4 w-4 text-accent" aria-hidden="true" />
                </a>
              </div>
            </Reveal>
          ) : null}
        </div>

        {/* Colonne droite : grille 2×2 de cartes radio tactiles */}
        <div className="min-w-0 lg:col-span-7" role="radiogroup" aria-label="Choisir un service">
          <Reveal
            className="grid gap-4 sm:grid-cols-2"
            stagger
            staggerStep={0.07}
          >
            {offers.map((offer) => {
              const isSelected = offer.id === selectedId;
              return (
                <button
                  key={offer.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelectedId(offer.id)}
                  className={`group flex min-h-[175px] flex-col justify-between rounded-2xl border p-6 text-left transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 ${
                    isSelected
                      ? "border-white bg-white text-ink shadow-[0_18px_40px_-14px_rgba(14,13,11,0.3)]"
                      : "border-ink/20 bg-ink/10 text-white hover:border-white/55 hover:bg-ink/20"
                  }`}
                >
                  <div className="flex w-full items-start justify-between gap-3">
                    <h3 className="font-display text-xl font-bold tracking-tight">
                      {offer.title}
                    </h3>
                    <span
                      aria-hidden="true"
                      className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                        isSelected
                          ? "border-accent bg-accent"
                          : "border-white/55 bg-transparent"
                      }`}
                    >
                      {isSelected ? (
                        <span className="h-2 w-2 rounded-full bg-white" />
                      ) : null}
                    </span>
                  </div>

                  <p
                    className={`mt-3 text-sm leading-relaxed ${
                      isSelected ? "text-text-body" : "text-white/90"
                    }`}
                  >
                    {offer.tagline}
                  </p>

                  <div className="mt-5 flex w-full items-center justify-between gap-2 pt-2">
                    <span
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                        isSelected
                          ? "bg-accent/10 text-accent"
                          : "bg-white/15 text-white"
                      }`}
                    >
                      <ServiceIcon id={offer.id} />
                    </span>
                    <span
                      className={`font-mono text-[11px] font-semibold ${
                        isSelected ? "text-ink/70" : "text-white/80"
                      }`}
                    >
                      {offer.priceStartingAt}
                    </span>
                  </div>
                </button>
              );
            })}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
