import Reveal from "@/components/Reveal";

const PROCESS_STEPS = [
  {
    number: "01",
    title: "Échange & devis",
    description:
      "Discussion rapide sur WhatsApp pour cadrer votre objectif, vos contraintes et vous remettre une estimation claire (tarif et délai).",
  },
  {
    number: "02",
    title: "Maquette",
    description:
      "Proposition de structure et d'interface sur Figma afin de valider le parcours utilisateur et le rendu avant le code.",
  },
  {
    number: "03",
    title: "Développement",
    description:
      "Intégration propre, rapide sur mobile et orientée conversion, avec points d'avancement réguliers à chaque étape clé.",
  },
  {
    number: "04",
    title: "Mise en ligne & suivi",
    description:
      "Déploiement sécurisé, tests sur mobile/desktop, prise en main et accompagnement après lancement pour vos ajustements.",
  },
];

/**
 * Méthode de travail en 4 étapes claires (rassure les prospects avant contact).
 * Bande crème papier (#F3F0E8) structurée par de fins filets éditoriaux.
 */
export default function ProcessSection() {
  return (
    <section
      id="methode"
      aria-labelledby="methode-title"
      className="w-full border-b border-ink/10 bg-paper"
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 border-b border-ink/12 pb-8 md:flex-row md:items-end">
            <div>
              <p className="inline-flex items-center gap-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-text-muted">
                <span aria-hidden="true" className="h-px w-6 bg-accent" />
                <span>Méthode</span>
              </p>
              <h2
                id="methode-title"
                className="mt-4 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.02] tracking-[-0.03em] text-ink"
              >
                Comment nous{" "}
                <span className="font-serif font-normal italic text-accent">
                  avançons
                </span>
              </h2>
            </div>

            <p className="max-w-[40ch] text-sm leading-[1.65] text-text-body sm:text-base">
              Un processus simple, transparent et sans jargon pour passer de
              votre idée à un produit en ligne.
            </p>
          </div>
        </Reveal>

        <Reveal
          className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4"
          stagger
          staggerStep={0.07}
        >
          {PROCESS_STEPS.map((step) => (
            <article
              key={step.number}
              className="group flex min-w-0 flex-col border-t-2 border-ink/15 pt-5 transition-colors hover:border-accent"
            >
              <span className="font-mono text-xs font-semibold tracking-[0.14em] text-accent">
                {step.number}
              </span>
              <h3 className="mt-3 font-display text-xl font-bold tracking-[-0.02em] text-ink">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-[1.65] text-text-body">
                {step.description}
              </p>
            </article>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
