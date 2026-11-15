"use client";

import { motion, useReducedMotion } from "framer-motion";
import { SITE_CONFIG } from "@/lib/constants";
import { getScrollRevealProps } from "@/components/useScrollReveal";
import SectionHeading from "@/components/motion/SectionHeading";
import Magnetic from "@/components/motion/Magnetic";

const METHOD_STEPS = [
  {
    number: "01",
    title: "Écouter & cadrer",
    description:
      "Appel de découverte de 30 min pour cerner vos objectifs, vos contraintes et vos utilisateurs cibles. Je rédige un cahier des charges synthétique validé ensemble.",
  },
  {
    number: "02",
    title: "Concevoir & prototyper",
    description:
      "Maquettes Figma haute fidélité, architecture technique et choix de stack avant la première ligne de code. Vous validez le parcours avant d'investir.",
  },
  {
    number: "03",
    title: "Développer & itérer",
    description:
      "Développement en sprints courts avec accès à un environnement de prévisualisation. Vous suivez l'avancement en temps réel, les retours sont intégrés rapidement.",
  },
  {
    number: "04",
    title: "Livrer & transmettre",
    description:
      "Déploiement en production, documentation claire et formation à la prise en main. Le code vous appartient à 100%, sans licence ni dépendance cachée.",
  },
];

const ABOUT_CARDS = [
  {
    label: "APPROCHE",
    value: "Code propriétaire",
    caption: "Le code livré vous appartient intégralement — aucune dépendance à mes outils.",
  },
  {
    label: "CADENCE",
    value: "2–3 projets / trimestre",
    caption: "Je limite volontairement le nombre de missions pour garantir un suivi de qualité.",
  },
  {
    label: "RÉACTIVITÉ",
    value: "< 24h de réponse",
    caption: "WhatsApp, email ou Meet — je vous réponds le jour même ou le lendemain.",
  },
];

export default function About() {
  const reduced = useReducedMotion() ?? false;

  return (
    <section
      id="a-propos"
      className="relative overflow-hidden py-12 sm:py-16 px-4 sm:px-6 lg:px-12 bg-gradient-to-b from-[#EEF2F7] via-[#F5F8FC] to-[#EEF2F7] border-t border-[rgba(34,37,42,0.06)] text-[#22252A] scroll-mt-20"
      aria-label="À propos d'Esdras Thychel MBOULOUKOUE — KoniG.dev"
    >
      {/* Halos doux en arrière-plan */}
      <div
        className="pointer-events-none absolute top-10 right-1/4 w-96 h-96 rounded-full bg-white/70 blur-3xl -z-10"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-10 left-1/4 w-96 h-96 rounded-full bg-white/60 blur-3xl -z-10"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto">
        {/* En-tête de section — même motif que la section Contact */}
        <div className="mb-8 sm:mb-12 text-center">
          <SectionHeading
            kicker={
              <div className="inline-flex items-center gap-2">
                <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#22252A]">
                  03 // À PROPOS
                </span>
                <span className="h-3 w-px bg-[rgba(34,37,42,0.15)]" />
                <span className="font-mono text-[11px] text-[#6B7480] uppercase tracking-wider">
                  Philosophie &amp; Méthode
                </span>
              </div>
            }
            title="À l'intersection du code solide"
            titleAccent="et de l'impact réel."
            titleClassName="font-heading font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight text-[#22252A] leading-[1.08] max-w-3xl mx-auto"
            accentClassName="font-serif italic font-normal text-[#22252A] not-italic"
          />
        </div>

        {/* Bloc biographique — cartes Soft UI comme le reste du site */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10 sm:mb-14">
          <motion.div
            {...getScrollRevealProps({ y: 30 })}
            className="lg:col-span-7 rounded-[28px] bg-white border border-white/95 shadow-contact-card p-8 sm:p-10 lg:p-12"
          >
            <p className="font-mono text-xs uppercase tracking-widest text-[#6B7480] mb-6">
              LE CHEMINEMENT
            </p>
            <p className="font-text text-base sm:text-lg text-[#22252A] leading-relaxed mb-6 font-normal">
              Je suis <strong className="font-semibold text-[#22252A]">Esdras Thychel MBOULOUKOUE</strong>,
              développeur full-stack et IA freelance basé à Brazzaville, République du Congo.
              Mon rôle dépasse la simple écriture de code : je collabore directement avec les
              décideurs pour modéliser des solutions logicielles durables.
            </p>
            <p className="font-text text-sm sm:text-base text-[#4A5663] leading-relaxed font-normal">
              En combinant une maîtrise poussée des architectures Next.js et TypeScript avec
              l&apos;écosystème IA (n8n, Mistral AI, agents autonomes), j&apos;accompagne les fondateurs,
              PME et équipes africaines et internationales qui veulent des outils qui leur
              ressemblent — sans dépendance à une agence, sans bloatware.
            </p>
          </motion.div>

          <div className="lg:col-span-5 flex flex-col gap-4">
            {ABOUT_CARDS.map((card, i) => (
              <motion.div
                key={card.label}
                {...getScrollRevealProps({ y: 20, delay: i * 0.1 })}
                className="flex-1 rounded-[24px] bg-white border border-white/95 shadow-contact-card p-5 sm:p-6 transition-all duration-300 hover:-translate-y-0.5"
              >
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#6B7480] mb-1">
                  {card.label}
                </p>
                <p className="font-heading font-bold text-xl sm:text-2xl text-[#22252A] mb-1 tracking-tight">
                  {card.value}
                </p>
                <p className="font-text text-xs text-[#4A5663] leading-relaxed">
                  {card.caption}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Méthode en 4 étapes linéaires — pas de cycle rotatif */}
        <div>
          <motion.div
            {...getScrollRevealProps()}
            className="inline-flex items-center gap-2 mb-10"
          >
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#22252A]">
              04 // MA MÉTHODE
            </span>
            <span className="h-3 w-px bg-[rgba(34,37,42,0.15)]" />
            <span className="font-mono text-[11px] text-[#6B7480] uppercase tracking-wider">
              Processus de mission
            </span>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {METHOD_STEPS.map((step, index) => (
              <motion.div
                key={step.number}
                {...getScrollRevealProps({ y: 25, delay: index * 0.12, margin: "-60px" })}
                className="group relative rounded-[24px] bg-white border border-white/95 shadow-contact-card p-6 sm:p-7 transition-all duration-300 hover:-translate-y-0.5 overflow-hidden"
              >
                {/* Numéro de fond (décoratif) */}
                <span className="absolute -top-2 -right-2 font-heading font-black text-6xl text-[#22252A]/[0.04] select-none pointer-events-none transition-colors duration-300 group-hover:text-[#22252A]/[0.07]">
                  {step.number}
                </span>

                {/* Étape */}
                <div className="relative">
                  <div className="flex items-center gap-3 mb-4">
                    <motion.span
                      className="inline-block font-mono text-xs font-bold text-[#22252A]"
                      initial={reduced ? { scale: 1, opacity: 1 } : { scale: 0.4, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true, margin: "-60px" }}
                      transition={{
                        type: "spring",
                        stiffness: 260,
                        damping: 18,
                        delay: reduced ? 0 : 0.25 + index * 0.12,
                      }}
                    >
                      {step.number}
                    </motion.span>
                    {index < METHOD_STEPS.length - 1 && (
                      <motion.div
                        className="hidden lg:block absolute left-full top-[calc(50%-0.5px)] w-[calc(100%+24px)] h-px bg-gradient-to-r from-[rgba(34,37,42,0.18)] to-transparent origin-left"
                        initial={{ scaleX: reduced ? 1 : 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true, margin: "-60px" }}
                        transition={{
                          duration: reduced ? 0 : 0.7,
                          delay: reduced ? 0 : 0.45 + index * 0.12,
                          ease: "easeOut",
                        }}
                      />
                    )}
                  </div>
                  <h3 className="font-heading font-bold text-base sm:text-lg text-[#22252A] mb-3 tracking-tight">
                    {step.title}
                  </h3>
                  <p className="font-text text-xs sm:text-sm text-[#4A5663] leading-relaxed font-normal">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* CTA de fin de section — même bannière que les pages /services et /a-propos */}
        <motion.div
          {...getScrollRevealProps({ delay: 0.3 })}
          className="mt-16 sm:mt-24 w-full p-8 sm:p-12 rounded-[28px] bg-gradient-to-br from-[#F4F7FA] to-[#EDF1F6] border border-white/95 shadow-contact-card flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left"
        >
          <div>
            <p className="font-heading font-bold text-xl sm:text-2xl text-[#22252A] mb-2 tracking-tight">
              Prêt à démarrer votre projet ?
            </p>
            <p className="font-text text-sm text-[#4A5663]">
              Appelez-moi directement ou décrivez votre besoin via WhatsApp — je réponds sous 24h.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <Magnetic>
              <a
                href={SITE_CONFIG.whatsapp.url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#3A3F46] to-[#14161A] text-white font-text text-xs font-bold uppercase tracking-wider shadow-btn-submit hover:-translate-y-0.5 transition-all"
              >
                WhatsApp
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href="#contact"
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 rounded-xl bg-white text-[#22252A] font-text text-xs font-semibold tracking-wider shadow-pill-relief border border-white/95 hover:-translate-y-0.5 transition-all"
              >
                Formulaire
              </a>
            </Magnetic>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
