"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/projects-data";

type ProjectDeckProps = Readonly<{
  projects: Project[];
}>;

/**
 * Roue verticale infinie des projets dans le Hero.
 *
 * - Défile de haut en bas en boucle sans fin (pure animation GPU `translate3d`, 60 fps).
 * - Fondu haut/bas doux (`mask-image`) pour l'illusion d'un cylindre qui tourne.
 * - Se met en pause automatiquement au survol pour laisser cliquer sur un projet.
 * - Respecte strictement `prefers-reduced-motion: reduce`.
 */
export default function ProjectDeck({ projects }: ProjectDeckProps) {
  if (projects.length === 0) return null;

  // Remplit suffisamment une moitié de boucle même avec 2 projets
  const baseList =
    projects.length < 4 ? [...projects, ...projects] : projects;
  // Double la liste pour une boucle verticale parfaitement continue
  const track = [...baseList, ...baseList];

  return (
    <div className="relative flex w-full flex-col items-center lg:items-end">
      <div
        aria-label="Aperçu continu des réalisations"
        className="vertical-wheel-wrap vertical-wheel-mask relative h-[410px] w-full max-w-[540px] overflow-hidden sm:h-[460px] lg:h-[500px]"
      >
        <div className="vertical-wheel-track gap-5 pb-5">
          {track.map((project, idx) => {
            const isDuplicate = idx >= baseList.length;
            const hostname = project.lien
              ? project.lien.replace(/^https?:\/\//, "").replace(/\/$/, "")
              : project.slug;

            return (
              <article
                key={`${project.slug}-${idx}`}
                aria-hidden={isDuplicate}
                data-cursor="Voir"
                className="group relative flex shrink-0 flex-col overflow-hidden rounded-2xl border border-ink/15 bg-ink shadow-[0_24px_52px_-20px_rgba(14,13,11,0.34)] transition-transform duration-300 hover:scale-[1.015]"
              >
                {/* Barre navigateur monochrome sobre */}
                <div className="flex h-8 shrink-0 items-center gap-3 border-b border-white/10 bg-[#171612] px-3.5">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-white/25" />
                    <span className="h-2 w-2 rounded-full bg-white/25" />
                    <span className="h-2 w-2 rounded-full bg-white/25" />
                  </div>
                  <div className="mx-auto flex max-w-[66%] items-center truncate rounded-full border border-white/10 bg-white/[0.06] px-3 py-0.5 font-mono text-[10px] text-white/70">
                    {hostname}
                  </div>
                  <span className="w-8 shrink-0" aria-hidden="true" />
                </div>

                {/* Aperçu image + dégradé bas maîtrisé */}
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface-elevated">
                  {project.image ? (
                    <Image
                      src={project.image}
                      alt={isDuplicate ? "" : `Aperçu du projet ${project.nom}`}
                      fill
                      priority={idx < 2}
                      draggable={false}
                      sizes="(max-width: 767px) 92vw, 540px"
                      className="select-none object-cover object-top transition-transform duration-500 ease-editorial group-hover:scale-[1.04]"
                    />
                  ) : null}

                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0E0D0B] via-[#0E0D0B]/75 to-transparent"
                  />

                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white/75">
                        {project.categorie}
                        {project.annee ? ` · ${project.annee}` : ""}
                      </p>
                      <h3 className="mt-0.5 truncate font-display text-lg font-bold tracking-[-0.02em] text-white sm:text-xl">
                        {project.nom}
                      </h3>
                    </div>

                    {project.lien ? (
                      <a
                        href={project.lien}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={isDuplicate ? -1 : 0}
                        aria-label={`Ouvrir ${project.nom} (nouvel onglet)`}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ink transition-transform duration-200 hover:scale-105 hover:bg-accent hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                      >
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Indication discrète */}
      <p className="mt-3 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-text-muted">
        Survolez pour mettre en pause
      </p>
    </div>
  );
}
