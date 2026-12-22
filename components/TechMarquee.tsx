import { SKILL_CATEGORIES } from "@/lib/about-data";

/**
 * Bandeau défilant infini des technologies réellement maîtrisées (bas du Hero).
 * - Fondu latéral CSS `mask-image` (aucun JS).
 * - Se met en pause au survol et s'arrête sous `prefers-reduced-motion: reduce`.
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
      className="marquee-wrap marquee-mask relative w-full overflow-hidden border-t border-ink/10 py-5"
    >
      <div className="marquee-track items-center gap-8 pr-8">
        {track.map((skill, index) => (
          <span
            key={`${skill}-${index}`}
            aria-hidden={index >= uniqueSkills.length}
            className="inline-flex shrink-0 items-center gap-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-text-body"
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-accent/80"
            />
            {skill}
          </span>
        ))}
      </div>
    </div>
  );
}
