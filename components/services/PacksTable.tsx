"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import TransitionLink from "@/components/transition/TransitionLink";
import SectionHeading from "@/components/motion/SectionHeading";
import { SERVICE_PACKS } from "@/lib/services-data";

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;

export default function PacksTable() {
  const reduced = useReducedMotion() ?? false;

  return (
    <section
      className="w-full my-20 sm:my-28"
      aria-labelledby="packs-heading"
    >
      <div className="mb-12">
        <SectionHeading
          align="left"
          kicker={
            <div className="inline-flex items-center gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#22252A]">
                02 // FORMULES &amp; TARIFS
              </span>
              <span className="h-3 w-px bg-[rgba(34,37,42,0.15)]" />
              <span className="font-mono text-[11px] text-[#6B7480] uppercase tracking-wider">
                Devis clair avant démarrage
              </span>
            </div>
          }
          title="Formules et tarifs indicatifs"
          subtitle="Trois niveaux d'accompagnement pour choisir la formule la plus adaptée à votre étape de développement."
        />
      </div>

      {/* Grille des 3 packs Soft UI — entrée en cascade */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
        {SERVICE_PACKS.map((pack, index) => {
          return (
            <motion.article
              key={pack.id}
              initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 38 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-70px" }}
              transition={{
                duration: reduced ? 0 : 0.8,
                delay: reduced ? 0 : index * 0.14,
                ease: EXPO_OUT,
              }}
              whileHover={reduced ? undefined : { y: -6 }}
              className={`rounded-[28px] p-6 sm:p-8 flex flex-col justify-between transition-[box-shadow,border-color] duration-300 ${
                pack.highlight
                  ? "bg-gradient-to-br from-[#F4F7FA] to-[#EDF1F6] border-2 border-[#22252A] shadow-contact-card"
                  : "bg-white border border-white/95 shadow-contact-card"
              }`}
            >
              <div>
                {/* En-tête du pack */}
                <div className="mb-6 pb-6 border-b border-[rgba(34,37,42,0.08)]">
                  {pack.highlight && (
                    <motion.span
                      initial={reduced ? { scale: 1, opacity: 1 } : { scale: 0.6, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true, margin: "-70px" }}
                      transition={{
                        type: "spring",
                        stiffness: 320,
                        damping: 18,
                        delay: reduced ? 0 : 0.35 + index * 0.14,
                      }}
                      className="inline-block px-3 py-1 mb-3 rounded-full bg-[#22252A] text-white font-text text-[10px] font-bold uppercase tracking-wider"
                    >
                      Recommandé
                    </motion.span>
                  )}
                  <h3 className="font-display font-extrabold text-xl sm:text-2xl text-[#22252A] tracking-tight mb-1">
                    {pack.name}
                  </h3>
                  <p className="font-text text-xs text-[#6B7480] mb-4 min-h-[32px]">
                    {pack.targetAudience}
                  </p>

                  <div className="flex items-baseline gap-1">
                    <span className="font-display font-black text-2xl sm:text-3xl text-[#22252A] tracking-tight">
                      {pack.startingPrice}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-[#6B7480] mt-1">
                    Délai habituel : {pack.duration}
                  </p>
                </div>

                {/* Caractéristiques — cascade interne courte */}
                <div className="mb-8">
                  <span className="font-text text-xs font-bold uppercase tracking-wider text-[#22252A] block mb-3.5">
                    Inclus dans cette formule :
                  </span>
                  <ul className="space-y-3">
                    {pack.features.map((feature, i) => (
                      <motion.li
                        key={i}
                        initial={reduced ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: "-70px" }}
                        transition={{
                          duration: reduced ? 0 : 0.45,
                          delay: reduced ? 0 : 0.45 + Math.min(i, 4) * 0.06,
                          ease: EXPO_OUT,
                        }}
                        className="font-text text-xs text-[#4A5663] flex items-start gap-2.5 leading-relaxed"
                      >
                        {/* Coche SVG minimaliste faite main */}
                        <svg
                          className="w-4 h-4 text-[#22252A] shrink-0 mt-0.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        <span>{feature}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Bouton vers contact */}
              <motion.div
                initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-70px" }}
                transition={{
                  duration: reduced ? 0 : 0.55,
                  delay: reduced ? 0 : 0.6 + index * 0.14,
                  ease: EXPO_OUT,
                }}
              >
                <TransitionLink
                  href={`/contact?pack=${encodeURIComponent(pack.name)}`}
                  className={`w-full h-12 rounded-[14px] flex items-center justify-center font-text text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#22252A] focus-visible:outline-offset-2 ${
                    pack.highlight
                      ? "bg-gradient-to-r from-[#3A3F46] to-[#14161A] text-white shadow-btn-submit hover:-translate-y-0.5"
                      : "bg-[#EEF2F7] text-[#22252A] shadow-pill-relief border border-white/95 hover:-translate-y-0.5"
                  }`}
                >
                  Choisir cette formule
                </TransitionLink>
              </motion.div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
