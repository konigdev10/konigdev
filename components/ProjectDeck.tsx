"use client";

import { useCallback, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, MoveHorizontal } from "lucide-react";
import type { Project } from "@/lib/projects-data";

type ProjectDeckProps = Readonly<{
  projects: Project[];
}>;

/**
 * Pile interactive de cartes projets en cadre navigateur.
 * - Palette monochrome/encre cohérente avec la règle 60-30-10 (rouge réservé aux accents).
 * - Alignée sur le bord droit de la grille sur desktop pour un équilibre optique net.
 * - Glisser-déposer tactile/souris (drag horizontal) ou boutons ← / →.
 */
export default function ProjectDeck({ projects }: ProjectDeckProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startXRef = useRef<number | null>(null);

  const count = projects.length;

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  if (count === 0) return null;

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("a")) return;
    startXRef.current = e.clientX;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDragging || startXRef.current === null) return;
    const delta = e.clientX - startXRef.current;
    setDragOffset(Math.max(-140, Math.min(140, delta)));
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    if (dragOffset < -55) goNext();
    else if (dragOffset > 55) goPrev();
    startXRef.current = null;
    setIsDragging(false);
    setDragOffset(0);
  };

  return (
    <div className="relative flex w-full flex-col items-center lg:items-end">
      {/* Zone empilée des cadres navigateur (léger décalage droit réservé pour la carte arrière) */}
      <div
        className="relative h-[300px] w-full max-w-[600px] touch-pan-y sm:h-[360px] lg:mr-3 lg:h-[390px]"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        data-cursor="Drag"
      >
        {projects.map((project, idx) => {
          const offset = (idx - activeIndex + count) % count;
          const isActive = offset === 0;
          const isNext = offset === 1;

          let transform = "translate3d(0, 0, 0) rotate(0deg) scale(1)";
          let zIndex = 30;
          let opacity = 1;

          if (isActive) {
            const tilt = dragOffset * 0.035;
            transform = `translate3d(${dragOffset}px, 0, 0) rotate(${tilt}deg) scale(1)`;
            zIndex = 30;
          } else if (isNext) {
            transform = "translate3d(14px, 12px, 0) rotate(2.6deg) scale(0.955)";
            zIndex = 20;
            opacity = 0.85;
          } else {
            transform = "translate3d(-12px, 20px, 0) rotate(-2.4deg) scale(0.91)";
            zIndex = 10;
            opacity = 0.6;
          }

          const hostname = project.lien
            ? project.lien.replace(/^https?:\/\//, "").replace(/\/$/, "")
            : project.slug;

          return (
            <article
              key={project.slug}
              aria-hidden={!isActive}
              style={{
                transform,
                zIndex,
                opacity,
                transition:
                  isDragging && isActive
                    ? "none"
                    : "transform 480ms cubic-bezier(0.22, 1, 0.36, 1), opacity 360ms ease",
              }}
              className={`absolute inset-0 flex flex-col overflow-hidden rounded-2xl border border-ink/15 bg-ink shadow-[0_28px_60px_-20px_rgba(14,13,11,0.34)] ${
                isActive ? "cursor-grab active:cursor-grabbing" : "pointer-events-none"
              }`}
            >
              {/* Barre navigateur sobre et monochrome (cohérence éditoriale) */}
              <div className="flex h-9 shrink-0 items-center gap-3 border-b border-white/10 bg-[#171612] px-3.5">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2 w-2 rounded-full bg-white/25" />
                  <span className="h-2 w-2 rounded-full bg-white/25" />
                  <span className="h-2 w-2 rounded-full bg-white/25" />
                </div>
                <div className="mx-auto flex max-w-[66%] items-center truncate rounded-full border border-white/10 bg-white/[0.06] px-3 py-0.5 font-mono text-[10px] tracking-[0.02em] text-white/70">
                  {hostname}
                </div>
                <span className="w-8 shrink-0" aria-hidden="true" />
              </div>

              {/* Aperçu image + dégradé bas maîtrisé */}
              <div className="relative flex-1 overflow-hidden bg-surface-elevated">
                {project.image ? (
                  <Image
                    src={project.image}
                    alt={`Aperçu du projet ${project.nom}`}
                    fill
                    priority={isActive}
                    draggable={false}
                    sizes="(max-width: 767px) 92vw, 500px"
                    className="select-none object-cover object-top"
                  />
                ) : null}

                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#0E0D0B] via-[#0E0D0B]/75 to-transparent"
                />

                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white/75">
                      {project.categorie}
                      {project.annee ? ` · ${project.annee}` : ""}
                    </p>
                    <h3 className="mt-1 truncate font-display text-xl font-bold tracking-[-0.02em] text-white sm:text-2xl">
                      {project.nom}
                    </h3>
                  </div>

                  {project.lien ? (
                    <a
                      href={project.lien}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={isActive ? 0 : -1}
                      aria-label={`Ouvrir ${project.nom} (nouvel onglet)`}
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-ink transition-transform duration-200 hover:scale-105 hover:bg-accent hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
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

      {/* Contrôles alignés sous le deck */}
      <div className="mt-7 flex w-full max-w-[600px] items-center justify-between gap-4 lg:mr-3">
        <span
          aria-live="polite"
          className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-text-muted"
        >
          <MoveHorizontal className="h-3.5 w-3.5 text-ink" aria-hidden="true" />
          <span>
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(count).padStart(2, "0")}
          </span>
        </span>

        {/* Indicateurs de pagination discrets */}
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {projects.map((p, i) => (
            <span
              key={p.slug}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === activeIndex ? "w-6 bg-accent" : "w-1.5 bg-ink/20"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Projet précédent"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 bg-surface text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Projet suivant"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 bg-surface text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
