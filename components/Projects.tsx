"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, X } from "lucide-react";
import Reveal from "@/components/Reveal";
import {
  PROJECTS,
  type Project,
  type ProjectCategory,
  type ProjectStatus,
} from "@/lib/projects-data";
import { getSupabaseBrowserClient } from "@/lib/supabase";

gsap.registerPlugin(ScrollTrigger);

/**
 * Alternance éditoriale fidèle à la palette KoniG.dev :
 * Encre (#0E0D0B) → Rouge signal (#D92027) → Blanc chaud (#FFFDF8)
 */
const CARD_THEMES = [
  {
    bg: "bg-ink text-white border-white/15",
    rule: "border-white/15",
    muted: "text-white/65",
    numeral: "text-white/[0.08]",
    badge: "bg-accent text-white",
  },
  {
    bg: "bg-accent text-white border-white/25",
    rule: "border-white/25",
    muted: "text-white/85",
    numeral: "text-white/16",
    badge: "bg-ink text-white",
  },
  {
    bg: "bg-surface text-ink border-ink/15",
    rule: "border-ink/12",
    muted: "text-text-muted",
    numeral: "text-ink/[0.06]",
    badge: "bg-ink text-white",
  },
] as const;

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>(PROJECTS);
  const [selected, setSelected] = useState<Project | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);

  // Synchronisation en direct depuis Supabase (avec repli statique)
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    let cancelled = false;
    supabase
      .from("projects")
      .select(
        "slug, nom, categorie, annee, statut, role, resume, outils, resultat, image, lien, sort_order"
      )
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .then(({ data }) => {
        if (cancelled || !data || data.length === 0) return;
        setProjects(
          data.map((row) => ({
            slug: row.slug as string,
            nom: row.nom as string,
            categorie: (row.categorie as ProjectCategory) || "Site web",
            annee: (row.annee as string | null) ?? undefined,
            statut: (row.statut as ProjectStatus) || "En ligne",
            role: (row.role as string) ?? "",
            resume: (row.resume as string) ?? "",
            outils: Array.isArray(row.outils) ? (row.outils as string[]) : [],
            resultat: (row.resultat as string | null) ?? undefined,
            image: (row.image as string | null) ?? undefined,
            lien: (row.lien as string | null) ?? undefined,
          }))
        );
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Animation de la pile qui tourne et s'évente au scroll (GSAP ScrollTrigger)
  useEffect(() => {
    const section = sectionRef.current;
    const deck = deckRef.current;
    if (!section || !deck || projects.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-deck-card]", deck);
      const count = cards.length;
      const mid = (count - 1) / 2;

      cards.forEach((card, i) => {
        const dir = i - mid;
        const startRot = dir * -4 + (i % 2 === 0 ? -3 : 3);
        const endRot = dir * 10 + (i % 2 === 0 ? -4 : 4);
        const startX = dir * 12;
        const endX = dir * (count > 2 ? 120 : 170);
        const endY = Math.abs(dir) * 26;

        gsap.fromTo(
          card,
          {
            rotate: startRot,
            x: startX,
            y: i * 10,
            scale: 1 - (count - 1 - i) * 0.03,
          },
          {
            rotate: endRot,
            x: endX,
            y: endY,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 75%",
              end: "bottom 25%",
              scrub: 0.7,
            },
          }
        );
      });
    }, section);

    return () => ctx.revert();
  }, [projects]);

  // Gestion de la modale (fermeture Échap + blocage scroll fond)
  useEffect(() => {
    if (!selected) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selected]);

  return (
    <section
      id="realisations"
      ref={sectionRef}
      aria-labelledby="realisations-title"
      className="relative w-full overflow-x-clip bg-paper-2"
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 border-b border-ink/12 pb-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-text-muted">
                <span aria-hidden="true" className="h-px w-6 bg-accent" />
                <span>Réalisations</span>
              </p>
              <h2
                id="realisations-title"
                className="mt-4 font-display text-[clamp(2.2rem,4vw,3.4rem)] font-bold leading-[1.0] tracking-[-0.035em] text-ink"
              >
                Projets{" "}
                <span className="font-serif font-normal italic text-accent">
                  récents
                </span>
              </h2>
            </div>
            <p className="max-w-[38ch] text-sm leading-[1.65] text-text-body sm:text-base">
              Faites défiler pour déployer la pile, puis cliquez sur une carte
              pour ouvrir les détails du projet.
            </p>
          </div>
        </Reveal>

        {/* Pile compacte rotative au scroll (desktop & tablette) + pile verticale fluide (mobile) */}
        <div
          ref={deckRef}
          className="relative mx-auto mt-14 flex min-h-[380px] w-full max-w-5xl items-center justify-center py-10 sm:min-h-[430px] sm:py-16"
        >
          <div className="relative flex w-full flex-col items-center gap-5 sm:h-[360px] sm:w-[340px] sm:gap-0 md:h-[380px] md:w-[370px]">
            {projects.map((project, index) => {
              const theme = CARD_THEMES[index % CARD_THEMES.length];
              const num = String(index + 1).padStart(2, "0");

              return (
                <button
                  key={project.slug}
                  type="button"
                  data-deck-card
                  data-cursor="Voir"
                  onClick={() => setSelected(project)}
                  aria-label={`Voir les détails du projet ${project.nom}`}
                  style={{ zIndex: index + 1 }}
                  className={`group flex w-full max-w-[360px] cursor-pointer flex-col overflow-hidden rounded-[24px] border text-left shadow-[0_24px_60px_-20px_rgba(14,13,11,0.36)] transition-shadow duration-300 hover:z-40 hover:shadow-[0_32px_80px_-18px_rgba(14,13,11,0.5)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-4 sm:absolute sm:inset-0 sm:max-w-none will-change-transform ${theme.bg}`}
                >
                  {/* Barre de métadonnées fine */}
                  <div
                    className={`flex items-center justify-between gap-2 border-b px-5 py-3 ${theme.rule}`}
                  >
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em]">
                      {num}{" "}
                      <span className={theme.muted}>
                        / {project.categorie}
                        {project.annee ? ` · ${project.annee}` : ""}
                      </span>
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] ${theme.badge}`}
                    >
                      {project.statut}
                    </span>
                  </div>

                  {/* Capture compacte */}
                  {project.image ? (
                    <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-black/15">
                      <Image
                        src={project.image}
                        alt={`Aperçu du projet ${project.nom}`}
                        fill
                        sizes="(max-width: 639px) 92vw, 370px"
                        className="object-cover object-top transition-transform duration-500 ease-editorial group-hover:scale-[1.05]"
                      />
                    </div>
                  ) : null}

                  {/* Pied de carte avec chiffre filigrane + titre + flèche */}
                  <div className="relative flex flex-1 items-end justify-between gap-3 overflow-hidden px-5 py-4">
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute -bottom-4 -right-2 select-none font-display text-[5.5rem] font-extrabold leading-none tracking-[-0.06em] ${theme.numeral}`}
                    >
                      {num}
                    </span>

                    <div className="relative z-10 min-w-0">
                      <h3 className="truncate font-display text-xl font-extrabold uppercase tracking-[-0.025em]">
                        {project.nom}
                      </h3>
                      <p
                        className={`mt-1 line-clamp-1 font-mono text-[10px] uppercase tracking-[0.1em] ${theme.muted}`}
                      >
                        Cliquer pour ouvrir
                      </p>
                    </div>

                    <span className="relative z-10 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ink transition-transform duration-200 group-hover:rotate-12 group-hover:scale-105">
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Boîte de dialogue détaillée du projet */}
      {selected ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0E0D0B]/75 p-4 backdrop-blur-sm sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-slide-up relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px] border border-ink/15 bg-surface text-ink shadow-[0_32px_90px_-20px_rgba(0,0,0,0.55)]"
          >
            {/* Bouton fermer */}
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Fermer la fenêtre"
              className="absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-ink/85 text-white backdrop-blur-sm transition-colors hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            {selected.image ? (
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-paper-2">
                <Image
                  src={selected.image}
                  alt={`Capture complète du projet ${selected.nom}`}
                  fill
                  sizes="(max-width: 768px) 95vw, 672px"
                  className="object-cover object-top"
                />
                <span className="absolute left-4 top-4 rounded-full bg-ink/85 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
                  {selected.statut}
                </span>
              </div>
            ) : null}

            <div className="p-6 sm:p-8">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
                {selected.categorie}
                {selected.annee ? ` · ${selected.annee}` : ""}
              </p>

              <h3
                id="project-modal-title"
                className="mt-2 font-display text-3xl font-extrabold tracking-[-0.03em] text-ink"
              >
                {selected.nom}
              </h3>

              {selected.role ? (
                <p className="mt-2 text-xs font-semibold text-text-muted">
                  {selected.role}
                </p>
              ) : null}

              <p className="mt-4 text-sm leading-[1.7] text-text-body sm:text-base">
                {selected.resume}
              </p>

              {selected.resultat ? (
                <p className="mt-5 rounded-2xl border border-ink/10 bg-paper px-4 py-3 text-sm leading-relaxed text-text-body">
                  <strong className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink">
                    Impact :{" "}
                  </strong>
                  {selected.resultat}
                </p>
              ) : null}

              <ul
                className="mt-5 flex flex-wrap gap-2"
                aria-label={`Outils utilisés pour ${selected.nom}`}
              >
                {selected.outils.map((outil) => (
                  <li
                    key={outil}
                    className="rounded-full border border-ink/12 bg-paper px-3 py-1 font-mono text-[11px] font-medium text-ink"
                  >
                    {outil}
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-ink/10 pt-5">
                {selected.lien ? (
                  <a
                    href={selected.lien}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex min-h-[46px] items-center gap-2.5 rounded-full bg-ink pl-5 pr-2 text-xs font-semibold text-white transition-colors hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                  >
                    <span>Visiter le site</span>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 transition-transform duration-200 group-hover:rotate-12 group-hover:bg-white group-hover:text-ink">
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </a>
                ) : null}

                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-ink/15 px-5 text-xs font-semibold text-ink transition-colors hover:border-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
