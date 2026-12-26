"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Bot, Code2, Globe, Palette } from "lucide-react";
import Reveal from "@/components/Reveal";
import { SERVICE_OFFERS, type ServiceOffer } from "@/lib/services-data";
import { SITE_CONFIG } from "@/lib/constants";
import { getSupabaseBrowserClient } from "@/lib/supabase";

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
 * Section Services — Feuillet rouge signal (#D92027) chevauchant le Hero.
 *
 * Principes de design graphique appliqués :
 * - Grille asymétrique 12 colonnes parfaitement alignée (têtes + bords extérieurs).
 * - Zéro redondance : cartes 2×2 épurées (numéro, titre, accroche, icône),
 *   et bandeau de détail dédié pour l'offre sélectionnée (tarif, délai, stack, CTA).
 * - Contraste net (blanc pur #FFFFFF / encre #0E0D0B sur rouge signal #D92027).
 * - Transition fluide à chaque changement de sélection.
 */
export default function Services() {
  const [offers, setOffers] = useState<ServiceOffer[]>(() =>
    [...SERVICE_OFFERS].sort((a, b) => a.order - b.order)
  );
  const [selectedId, setSelectedId] = useState<string>(offers[0]?.id ?? "");

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    let cancelled = false;
    supabase
      .from("services")
      .select("slug, title, short_title, tagline, price_starting_at, typical_duration, description, technologies, sort_order")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .then(({ data }) => {
        if (cancelled || !data || data.length === 0) return;
        const mapped: ServiceOffer[] = data.map((row) => ({
          id: row.slug as string,
          order: (row.sort_order as number) ?? 0,
          title: row.title as string,
          shortTitle: (row.short_title as string) || (row.title as string),
          tagline: (row.tagline as string) ?? "",
          priceStartingAt: (row.price_starting_at as string) ?? "",
          typicalDuration: (row.typical_duration as string) ?? "",
          description: (row.description as string) ?? "",
          technologies: Array.isArray(row.technologies)
            ? (row.technologies as string[])
            : [],
        }));
        setOffers(mapped);
        setSelectedId((prev) =>
          mapped.some((m) => m.id === prev) ? prev : mapped[0]?.id ?? ""
        );
      });

    return () => {
      cancelled = true;
    };
  }, []);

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
      className="relative z-10 -mt-3 w-full rounded-t-[32px] bg-accent text-white shadow-[0_-18px_48px_-28px_rgba(14,13,11,0.28)] sm:rounded-t-[40px] md:-mt-5"
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        {/* Ligne supérieure : Titre éditorial à gauche + Grille 2×2 de sélection à droite */}
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Colonne gauche : hiérarchie stricte Eyebrow → H2 → Chapeau */}
          <div className="min-w-0 lg:col-span-5">
            <Reveal>
              <p className="inline-flex items-center gap-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
                <span
                  aria-hidden="true"
                  className="h-px w-6 bg-white/60"
                />
                <span>Services</span>
              </p>

              <h2
                id="services-title"
                className="mt-5 font-display text-[clamp(2.4rem,4.4vw,3.75rem)] font-bold leading-[0.98] tracking-[-0.035em] text-white"
              >
                Et votre{" "}
                <span className="relative inline-block font-serif font-normal italic">
                  projet ?
                  <svg
                    viewBox="0 0 180 14"
                    fill="none"
                    aria-hidden="true"
                    className="absolute -bottom-1.5 left-0 w-full text-ink/50"
                  >
                    <path
                      d="M2 9.5C38 2.5 88 12.5 128 5.5C150 2 166 7 178 4.5"
                      stroke="currentColor"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h2>

              <p className="mt-6 max-w-[34ch] text-base leading-[1.65] text-white/95 sm:text-[1.0625rem]">
                Choisissez le besoin qui correspond à votre objectif pour
                consulter les détails et démarrer sur WhatsApp.
              </p>
            </Reveal>
          </div>

          {/* Colonne droite : grille 2×2 épurée et de hauteur uniforme */}
          <div
            className="min-w-0 lg:col-span-7"
            role="radiogroup"
            aria-label="Choisir un service"
          >
            <Reveal
              className="grid auto-rows-fr gap-4 sm:grid-cols-2"
              stagger
              staggerStep={0.06}
            >
              {offers.map((offer, index) => {
                const isSelected = offer.id === selectedId;
                return (
                  <button
                    key={offer.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedId(offer.id)}
                    className={`group flex h-full min-h-[168px] flex-col justify-between rounded-2xl border p-6 text-left transition-[background-color,border-color,color,transform,box-shadow] duration-250 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 ${
                      isSelected
                        ? "border-surface bg-surface text-ink shadow-[0_20px_44px_-16px_rgba(14,13,11,0.34)]"
                        : "border-white/25 bg-white/[0.06] text-white hover:border-white/55 hover:bg-white/[0.12]"
                    }`}
                  >
                    <div className="flex w-full items-start justify-between gap-3">
                      <span
                        className={`font-mono text-[11px] font-semibold tracking-[0.14em] ${
                          isSelected ? "text-accent" : "text-white/80"
                        }`}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <span
                        aria-hidden="true"
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                          isSelected
                            ? "border-accent bg-accent"
                            : "border-white/60 bg-transparent group-hover:border-white"
                        }`}
                      >
                        {isSelected ? (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        ) : null}
                      </span>
                    </div>

                    <div className="mt-4">
                      <h3 className="font-display text-xl font-bold leading-tight tracking-[-0.02em]">
                        {offer.title}
                      </h3>
                      <p
                        className={`mt-2 text-sm leading-[1.55] ${
                          isSelected ? "text-text-body" : "text-white/90"
                        }`}
                      >
                        {offer.tagline}
                      </p>
                    </div>

                    <div className="mt-5 flex w-full items-center justify-between gap-3 pt-1">
                      <div>
                        <p
                          className={`font-mono text-[11px] font-semibold leading-tight ${
                            isSelected ? "text-ink" : "text-white"
                          }`}
                        >
                          {offer.priceStartingAt}
                        </p>
                        <p
                          className={`mt-0.5 font-mono text-[10px] leading-tight ${
                            isSelected ? "text-text-muted" : "text-white/75"
                          }`}
                        >
                          {offer.typicalDuration}
                        </p>
                      </div>
                      <span
                        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                          isSelected
                            ? "bg-accent/10 text-accent"
                            : "bg-white/15 text-white"
                        }`}
                      >
                        <ServiceIcon id={offer.id} />
                      </span>
                    </div>
                  </button>
                );
              })}
            </Reveal>
          </div>
        </div>

        {/* Bandeau inférieur de détail : aligné sur toute la largeur (12 col.) */}
        {selectedOffer ? (
          <div className="mt-10 border-t border-white/25 pt-8 sm:mt-12 sm:pt-10">
            <div
              key={selectedOffer.id}
              className="animate-fade-slide-up grid items-end gap-8 lg:grid-cols-12 lg:gap-12"
            >
              {/* Description + technologies */}
              <div className="min-w-0 lg:col-span-7">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-white/85">
                  Détail · {selectedOffer.title}
                </p>
                <p className="mt-3 max-w-[58ch] text-base leading-[1.65] text-white">
                  {selectedOffer.description}
                </p>
                <ul
                  className="mt-5 flex flex-wrap gap-2"
                  aria-label={`Technologies pour ${selectedOffer.title}`}
                >
                  {selectedOffer.technologies.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-full border border-white/30 bg-white/[0.08] px-3 py-1 font-mono text-[11px] font-medium text-white"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Tarif + délai + action principale */}
              <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-end sm:justify-between lg:col-span-5 lg:flex-col lg:items-end lg:text-right">
                <div>
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-white/80">
                    Estimation · {selectedOffer.typicalDuration}
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold tracking-[-0.02em] text-white sm:text-[1.7rem]">
                    {selectedOffer.priceStartingAt}
                  </p>
                </div>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-[50px] shrink-0 items-center justify-center gap-3 rounded-full bg-ink pl-6 pr-2 text-sm font-semibold text-white shadow-[0_14px_30px_-14px_rgba(14,13,11,0.5)] transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
                >
                  <span>Discuter de cette offre</span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-ink transition-transform duration-200 group-hover:rotate-12">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </a>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
