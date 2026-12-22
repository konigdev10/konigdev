import Image from "next/image";
import Reveal from "@/components/Reveal";
import InteractiveOrb from "@/components/InteractiveOrb";
import { SITE_CONFIG } from "@/lib/constants";
import { IDENTITY_DETAILS, SKILL_CATEGORIES } from "@/lib/about-data";

/**
 * Bande sombre à fort contraste (#0E0D0B) inspirée de la section Creator d'aquidev.com.
 * - Gauche : Portrait de KoniG.dev sur fond d'orbe 3D léger (Canvas 2D) + fiche identité.
 * - Droite : Les 5 catégories de compétences réelles en cartes filaires sombres.
 */
export default function About() {
  return (
    <section
      id="a-propos"
      aria-labelledby="a-propos-title"
      className="relative w-full overflow-x-clip bg-ink text-white"
    >
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:gap-12">
        {/* Colonne gauche : portrait + orbe + repères d'identité */}
        <div className="min-w-0 lg:col-span-5">
          <Reveal>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              {SITE_CONFIG.brand}
            </p>
            <h2
              id="a-propos-title"
              className="mt-3 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.04] tracking-[-0.03em] text-white"
            >
              À propos de{" "}
              <span className="font-serif font-normal italic text-accent">
                l’auteur
              </span>
            </h2>
          </Reveal>

          <Reveal delay={0.1} className="mt-8">
            <div className="relative mx-auto flex max-w-sm items-end justify-center overflow-hidden rounded-3xl border border-white/10 bg-[#171511] pt-6">
              <div className="pointer-events-none absolute inset-0 opacity-75">
                <InteractiveOrb />
              </div>
              <Image
                src="/konigdev.png"
                alt={`Portrait de ${SITE_CONFIG.name}, ${SITE_CONFIG.brand}`}
                width={408}
                height={612}
                sizes="(max-width: 767px) 85vw, 380px"
                className="relative z-10 h-auto w-[84%] max-w-[300px] object-contain drop-shadow-[0_18px_36px_rgba(0,0,0,0.45)]"
              />
            </div>
          </Reveal>

          <Reveal delay={0.16} className="mt-8">
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {IDENTITY_DETAILS.map((detail) => (
                <div
                  key={detail.label}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3"
                >
                  <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white/55">
                    {detail.label}
                  </dt>
                  <dd className="mt-1 text-sm font-medium leading-snug text-white/95">
                    {detail.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        {/* Colonne droite : grille des compétences */}
        <div className="min-w-0 lg:col-span-7 lg:pt-12">
          <Reveal>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Stack &amp; Compétences
            </p>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-white/75">
              Une boîte à outils moderne orientée fiabilité, vitesse mobile et
              automatisation intelligente pour livrer vite sans dette technique.
            </p>
          </Reveal>

          <Reveal
            className="mt-8 grid gap-4 sm:grid-cols-2"
            stagger
            staggerStep={0.07}
          >
            {SKILL_CATEGORIES.map((category, index) => (
              <article
                key={category.title}
                className={`rounded-2xl border border-white/12 bg-white/[0.04] p-6 transition-colors duration-300 hover:border-accent/60 hover:bg-white/[0.07] ${
                  index === SKILL_CATEGORIES.length - 1 ? "sm:col-span-2" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-lg font-bold tracking-tight text-white">
                    {category.title}
                  </h3>
                  <span className="font-mono text-[11px] font-semibold text-accent">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {category.skills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 font-mono text-[11px] font-medium text-white/85"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
