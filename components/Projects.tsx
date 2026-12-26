"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/Reveal";
import MagneticButton from "@/components/MagneticButton";
import { PROJECTS, type Project, type ProjectCategory, type ProjectStatus } from "@/lib/projects-data";
import { getSupabaseBrowserClient } from "@/lib/supabase";

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>(PROJECTS);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    let cancelled = false;
    supabase
      .from("projects")
      .select("slug, nom, categorie, annee, statut, role, resume, outils, resultat, image, lien, sort_order")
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

  return (
    <section
      id="realisations"
      aria-labelledby="realisations-title"
      className="w-full bg-paper-2"
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-accent-dark">
                Réalisations
              </p>
              <h2
                id="realisations-title"
                className="mt-3 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.04] tracking-[-0.03em] text-ink"
              >
                Projets{" "}
                <span className="font-serif font-normal italic text-accent-dark">
                  récents
                </span>
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-text-body">
              Chaque réalisation est pensée pour la rapidité mobile, la clarté
              du parcours et la conversion directe.
            </p>
          </div>
        </Reveal>

        <Reveal className="mt-12 grid gap-8 md:grid-cols-2" stagger>
          {projects.map((project, index) => (
            <article
              key={project.slug}
              data-cursor="Voir"
              className={`card-interactive group flex min-w-0 flex-col overflow-hidden rounded-3xl border border-ink/10 bg-surface shadow-[0_18px_40px_-20px_rgba(14,13,11,0.18)] ${
                index === 1 ? "md:translate-y-4" : ""
              }`}
            >
              {project.image ? (
                <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-surface-elevated">
                  <Image
                    src={project.image}
                    alt={`Capture d'écran du projet ${project.nom}`}
                    fill
                    sizes="(max-width: 767px) 100vw, (max-width: 1151px) 50vw, 576px"
                    className="object-cover object-top transition-transform duration-700 ease-editorial group-hover:scale-[1.04]"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-ink/85 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
                    {project.statut}
                  </span>
                </div>
              ) : null}

              <div className="flex min-w-0 flex-1 flex-col p-6 sm:p-8">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-accent-dark">
                  {project.categorie}
                  {project.annee ? ` · ${project.annee}` : ""}
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink transition-colors group-hover:text-accent-dark">
                  {project.nom}
                </h3>
                <p className="mt-2 text-xs font-semibold text-text-muted">
                  {project.role}
                </p>
                <p className="mt-3 text-base leading-relaxed text-text-body">
                  {project.resume}
                </p>

                {project.resultat ? (
                  <p className="mt-4 rounded-xl border border-ink/10 bg-paper px-4 py-3 text-xs leading-relaxed text-text-body">
                    <strong className="font-mono uppercase tracking-[0.1em] text-ink">
                      Impact :{" "}
                    </strong>
                    {project.resultat}
                  </p>
                ) : null}

                <ul
                  className="mt-5 flex flex-wrap gap-2"
                  aria-label={`Outils utilisés pour ${project.nom}`}
                >
                  {project.outils.map((outil) => (
                    <li
                      key={outil}
                      className="inline-flex items-center rounded-full border border-ink/10 bg-paper px-3 py-1 font-mono text-[11px] font-medium text-text-body"
                    >
                      {outil}
                    </li>
                  ))}
                </ul>

                {project.lien ? (
                  <p className="mt-auto pt-7">
                    <MagneticButton strength={0.2}>
                      <a
                        href={project.lien}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visiter le site ${project.nom} (ouvre dans un nouvel onglet)`}
                        className="group/btn inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ink pl-5 pr-2 text-xs font-semibold text-white transition-colors hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                      >
                        <span>Visiter le site</span>
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 transition-transform duration-200 group-hover/btn:rotate-12 group-hover/btn:bg-white group-hover/btn:text-ink">
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </a>
                    </MagneticButton>
                  </p>
                ) : null}
              </div>
            </article>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
