import { ArrowUpRight } from "lucide-react";
import { SITE_CONFIG } from "@/lib/constants";
import { PROJECTS } from "@/lib/projects-data";
import { SERVICE_OFFERS } from "@/lib/services-data";
import ProjectDeck from "@/components/ProjectDeck";
import TechMarquee from "@/components/TechMarquee";
import MagneticButton from "@/components/MagneticButton";
import { HeroFadeGroup } from "@/components/HeroMotion";

const VERIFIED_PROJECT_SLUGS = new Set(["le-viceto", "neodomotique-congo"]);

const WHATSAPP_ICON_PATH =
  "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.297-.495.097-.198.05-.372-.025-.521-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479c0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";

export default function Hero() {
  const verifiedProjects = PROJECTS.filter(
    (project) =>
      VERIFIED_PROJECT_SLUGS.has(project.slug) &&
      project.image &&
      project.lien &&
      !project.nom.includes("[À REMPLIR]") &&
      !project.resume.includes("[À REMPLIR]")
  );

  return (
    <section
      id="accueil"
      aria-labelledby="hero-title"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip bg-paper pt-28 sm:pt-32 md:pt-28"
    >
      <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-4 pb-12 sm:px-6 lg:grid-cols-12 lg:gap-10">
        {/* Colonne gauche : titre éditorial + badges + CTAs */}
        <div className="min-w-0 lg:col-span-6">
          <HeroFadeGroup delay={0.05}>
            <h1
              id="hero-title"
              className="text-balance font-display text-[clamp(2.35rem,4.6vw,4.15rem)] font-semibold leading-[0.98] tracking-[-0.035em] text-ink"
            >
              Applications web{" "}
              <span className="font-serif font-normal italic text-accent">
                modernes
              </span>{" "}
              &amp; solutions{" "}
              <span className="font-serif font-normal italic text-accent">
                IA
              </span>{" "}
              sur-mesure.
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-text-body sm:text-lg">
              <strong className="font-semibold text-ink">
                {SITE_CONFIG.name}
              </strong>{" "}
              ({SITE_CONFIG.brand}) — Développeur Full-Stack &amp; Solutions IA
              Freelance pour fondateurs et équipes.
            </p>
          </HeroFadeGroup>

          {/* Badges factuels (liens d'ancre) */}
          <HeroFadeGroup delay={0.18}>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Repères clés">
              <li>
                <a
                  href="#realisations"
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-ink/15 bg-surface px-3.5 py-1 font-mono text-[11px] font-semibold text-ink transition-colors hover:border-accent hover:text-accent"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                  {verifiedProjects.length} projets en ligne
                </a>
              </li>
              <li>
                <a
                  href="#services"
                  className="inline-flex min-h-[34px] items-center rounded-full border border-ink/15 bg-surface px-3.5 py-1 font-mono text-[11px] font-semibold text-ink transition-colors hover:border-accent hover:text-accent"
                >
                  {SERVICE_OFFERS.length} offres sur-mesure
                </a>
              </li>
              <li>
                <a
                  href="#a-propos"
                  className="inline-flex min-h-[34px] items-center rounded-full border border-ink/15 bg-surface px-3.5 py-1 font-mono text-[11px] font-semibold text-text-body transition-colors hover:border-accent hover:text-ink"
                >
                  Brazzaville · {SITE_CONFIG.timezone}
                </a>
              </li>
            </ul>
          </HeroFadeGroup>

          {/* CTAs : pilule sombre avec icône orange + bouton rond WhatsApp */}
          <HeroFadeGroup delay={0.28}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <MagneticButton>
                <a
                  href="#services"
                  className="group inline-flex min-h-[50px] items-center gap-3 rounded-full bg-ink pl-6 pr-2 text-sm font-semibold text-white transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                >
                  <span>Démarrer un projet</span>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-accent text-white transition-transform duration-200 group-hover:rotate-12">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </a>
              </MagneticButton>

              <MagneticButton strength={0.22}>
                <a
                  href={SITE_CONFIG.whatsapp.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Discuter sur WhatsApp avec ${SITE_CONFIG.brand} (nouvel onglet)`}
                  className="inline-flex h-[50px] w-[50px] items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_10px_24px_-8px_rgba(34,197,94,0.55)] transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-2"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                    focusable="false"
                    className="h-5 w-5"
                  >
                    <path d={WHATSAPP_ICON_PATH} />
                  </svg>
                </a>
              </MagneticButton>
            </div>
          </HeroFadeGroup>
        </div>

        {/* Colonne droite : pile interactive de projets en cadre navigateur */}
        <div className="min-w-0 lg:col-span-6">
          <HeroFadeGroup delay={0.16}>
            <ProjectDeck projects={verifiedProjects} />
          </HeroFadeGroup>
        </div>
      </div>

      {/* Bandeau défilant infini des technologies */}
      <TechMarquee />
    </section>
  );
}
