import { SKILL_CATEGORIES } from "@/lib/about-data";

/**
 * Bandeau défilant infini des technologies réellement maîtrisées (bas du Hero).
 * - Palette neutre pour préserver la hiérarchie du rouge signal dans le Hero.
 * - Fondu latéral CSS `mask-image`, pause au survol et arrêt sous `prefers-reduced-motion`.
 */
export default function TechMarquee() {
  const uniqueSkills = Array.from(
    new Set(SKILL_CATEGORIES.flatMap((category) => category.skills))
  );

  // Double la liste pour une boucle CSS parfaitement continue
  const track = [...uniqueSkills, ...uniqueSkills];

  return (
    <div
      aria-label="Technologies maîtrisées"
      className="marquee-wrap marquee-mask relative z-10 w-full overflow-hidden border-t border-ink/10 py-4"
    >
      <div className="marquee-track items-center gap-8 pr-8">
        {track.map((skill, index) => (
          <span
            key={`${skill}-${index}`}
            aria-hidden={index >= uniqueSkills.length}
            className="inline-flex shrink-0 items-center gap-3 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-text-muted"
          >
            <span
              aria-hidden="true"
              className="h-1 w-1 rotate-45 bg-ink/30"
            />
            {skill}
          </span>
        ))}
      </div>
    </div>
  );
}
