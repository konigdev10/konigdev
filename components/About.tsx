import Image from "next/image";
import Reveal from "@/components/Reveal";
import InteractiveOrb from "@/components/InteractiveOrb";
import { SITE_CONFIG } from "@/lib/constants";
import { IDENTITY_DETAILS, SKILL_CATEGORIES } from "@/lib/about-data";

/**
 * Section À propos — Bande sombre éditoriale (#0E0D0B) à fort contraste.
 *
 * Principes de design graphique appliqués :
 * - Fin du « box soup » : identité et compétences structurées par des filets
 *   horizontaux fins plutôt que 12 cartes bordées concurrentes.
 * - Alignement rigoureux sur la grille 12 colonnes (bord gauche du portrait
 *   aligné sur le bord gauche du titre, zéro centrage flottant).
 * - Hiérarchie typographique nette et contrastes WCAG AA sur fond sombre.
 * - Accent rouge réservé aux points focaux (mot-clé italique, filet, orbe subtil).
 */
export default function About() {
  return (
    <section
      id="a-propos"
      aria-labelledby="a-propos-title"
      className="relative w-full overflow-x-clip bg-ink text-white"
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        {/* En-tête éditorial aligné sur toute la largeur */}
        <Reveal>
          <div className="flex flex-col justify-between gap-4 border-b border-white/12 pb-8 md:flex-row md:items-end">
            <div>
              <p className="inline-flex items-center gap-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-white/75">
                <span aria-hidden="true" className="h-px w-6 bg-accent" />
                <span>{SITE_CONFIG.brand}</span>
              </p>
              <h2
                id="a-propos-title"
                className="mt-4 font-display text-[clamp(2.2rem,4vw,3.4rem)] font-bold leading-[1.0] tracking-[-0.035em] text-white"
              >
                À propos de{" "}
                <span className="font-serif font-normal italic text-accent">
                  l’auteur
                </span>
              </h2>
            </div>

            <p className="max-w-[38ch] text-sm leading-[1.65] text-white/75 sm:text-base">
              Une approche orientée fiabilité, vitesse mobile et automatisation
              intelligente pour livrer vite sans dette technique.
            </p>
          </div>
        </Reveal>

        {/* Corps principal : Portrait (5 col.) + Identité & Stack (7 col.) */}
        <div className="mt-12 grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Colonne gauche : portrait éditorial aligné sur le bord gauche */}
          <div className="min-w-0 lg:col-span-5">
            <Reveal delay={0.08}>
              <div className="relative flex aspect-[4/5] w-full items-end justify-center overflow-hidden rounded-3xl border border-white/10 bg-[#151410] pt-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-65"
                >
                  <InteractiveOrb />
                </div>
                <Image
                  src="/konigdev.png"
                  alt={`Portrait de ${SITE_CONFIG.name}, ${SITE_CONFIG.brand}`}
                  width={408}
                  height={612}
                  sizes="(max-width: 1023px) 92vw, 440px"
                  className="relative z-10 h-full w-auto max-w-[90%] object-contain object-bottom drop-shadow-[0_22px_40px_rgba(0,0,0,0.55)]"
                />
                {/* Légende discrète intégrée au bas du cadre */}
                <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between bg-gradient-to-t from-[#0E0D0B]/90 via-[#0E0D0B]/40 to-transparent px-5 pb-4 pt-12">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white/85">
                    {SITE_CONFIG.brand}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white/85">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-accent"
                    />
                    {SITE_CONFIG.timezone}
                  </span>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Colonne droite : fiche identité en filets + index des compétences */}
          <div className="min-w-0 lg:col-span-7">
            {/* Identité structurée sans boîtes */}
            <Reveal delay={0.1}>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-white/65">
                Repères
              </p>
              <dl className="mt-4 grid grid-cols-1 border-t border-white/12 sm:grid-cols-2 sm:gap-x-8">
                {IDENTITY_DETAILS.map((detail) => (
                  <div
                    key={detail.label}
                    className="border-b border-white/12 py-3.5"
                  >
                    <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white/65">
                      {detail.label}
                    </dt>
                    <dd className="mt-1 text-sm font-medium leading-snug text-white">
                      {detail.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            {/* Stack & Compétences en index éditorial numéroté */}
            <Reveal delay={0.16} className="mt-12">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-white/65">
                Stack &amp; Compétences
              </p>

              <div className="mt-4 border-t border-white/12">
                {SKILL_CATEGORIES.map((category, index) => (
                  <article
                    key={category.title}
                    className="group grid gap-3 border-b border-white/12 py-5 transition-colors hover:border-white/25 sm:grid-cols-12 sm:items-baseline sm:gap-6"
                  >
                    <div className="flex items-baseline gap-3 sm:col-span-5">
                      <span className="font-mono text-[11px] font-semibold text-white/50 transition-colors group-hover:text-accent">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="font-display text-lg font-bold tracking-[-0.02em] text-white">
                        {category.title}
                      </h3>
                    </div>

                    <ul className="flex flex-wrap gap-x-2 gap-y-1.5 sm:col-span-7 sm:justify-end">
                      {category.skills.map((skill) => (
                        <li
                          key={skill}
                          className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 font-mono text-[11px] font-medium text-white/85 transition-colors group-hover:border-white/22 group-hover:text-white"
                        >
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
