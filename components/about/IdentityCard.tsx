"use client";

import React from "react";
import Image from "next/image";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import SectionHeading from "@/components/motion/SectionHeading";
import { IDENTITY_DETAILS, SKILL_CATEGORIES } from "@/lib/about-data";

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;

const riseIn = (delay: number): Variants => ({
  hidden: (reduced: boolean) => ({ opacity: reduced ? 1 : 0, y: reduced ? 0 : 26 }),
  visible: (reduced: boolean) => ({
    opacity: 1,
    y: 0,
    transition: { duration: reduced ? 0 : 0.75, delay: reduced ? 0 : delay, ease: EXPO_OUT },
  }),
});

export default function IdentityCard() {
  const reduced = useReducedMotion() ?? false;

  return (
    <section className="w-full my-16 sm:my-24" aria-labelledby="identity-heading">
      <div className="mb-8 sm:mb-10">
        <SectionHeading
          align="left"
          kicker={
            <div className="inline-flex items-center gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#22252A]">
                02 // L&apos;ESSENTIEL
              </span>
              <span className="h-3 w-px bg-[rgba(34,37,42,0.15)]" />
              <span className="font-mono text-[11px] text-[#6B7480] uppercase tracking-wider">
                Fiche &amp; boîte à outils
              </span>
            </div>
          }
          title="L'essentiel en un coup d'œil"
        />
      </div>

      {/* Carte Soft UI avec deux blocs côte à côte (empilés sous 900px) */}
      <div className="rounded-[28px] bg-gradient-to-br from-[#F4F7FA] to-[#EDF1F6] border border-white/95 shadow-contact-card p-6 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* ==============================================================
              BLOC GAUCHE : FICHE D'IDENTITÉ (LIGNES SÉPARÉES PAR FILET FIN)
              ============================================================== */}
          <motion.div
            custom={reduced}
            variants={riseIn(0)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="lg:col-span-5 bg-white rounded-[22px] border border-white/95 p-6 sm:p-7 shadow-pill-relief"
          >
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-[rgba(34,37,42,0.08)]">
              <span className="font-text text-xs font-bold uppercase tracking-wider text-[#22252A]">
                Fiche d&apos;identité
              </span>
              <div className="relative w-6 h-6">
                <Image
                  src="/logo.png"
                  alt="Logo KoniG.dev"
                  fill
                  sizes="24px"
                  className="object-contain"
                />
              </div>
            </div>

            <div className="divide-y divide-[rgba(34,37,42,0.06)]">
              {IDENTITY_DETAILS.map((detail, index) => (
                <motion.div
                  key={detail.label}
                  initial={reduced ? { opacity: 1, x: 0 } : { opacity: 0, x: -14 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{
                    duration: reduced ? 0 : 0.5,
                    delay: reduced ? 0 : 0.15 + Math.min(index, 6) * 0.06,
                    ease: EXPO_OUT,
                  }}
                  className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1"
                >
                  <span className="font-text text-[11px] text-[#6B7480] uppercase tracking-wide">
                    {detail.label}
                  </span>
                  <span className="font-text text-sm font-semibold text-[#22252A] sm:text-right">
                    {detail.value}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* ==============================================================
              BLOC DROITE : BOÎTE À OUTILS & STACK TECHNIQUE
              ============================================================== */}
          <motion.div
            custom={reduced}
            variants={riseIn(0.15)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="lg:col-span-7 bg-white rounded-[22px] border border-white/95 p-6 sm:p-7 shadow-pill-relief flex flex-col justify-between"
          >
            <div>
              <span className="font-text text-xs font-bold uppercase tracking-wider text-[#22252A] block mb-5 pb-3 border-b border-[rgba(34,37,42,0.08)]">
                Boîte à outils &amp; technologies
              </span>

              <div className="space-y-5">
                {SKILL_CATEGORIES.map((cat, catIndex) => (
                  <motion.div
                    key={cat.title}
                    initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{
                      duration: reduced ? 0 : 0.55,
                      delay: reduced ? 0 : 0.25 + catIndex * 0.1,
                      ease: EXPO_OUT,
                    }}
                  >
                    <span className="font-text text-[11px] font-semibold text-[#6B7480] uppercase tracking-wide block mb-2">
                      {cat.title}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {cat.skills.map((skill, skillIndex) => (
                        <motion.span
                          key={skill}
                          initial={reduced ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.7, y: 8 }}
                          whileInView={{ opacity: 1, scale: 1, y: 0 }}
                          viewport={{ once: true, margin: "-60px" }}
                          transition={{
                            type: "spring",
                            stiffness: 320,
                            damping: 22,
                            delay: reduced
                              ? 0
                              : 0.3 + catIndex * 0.1 + Math.min(skillIndex, 8) * 0.035,
                          }}
                          className="px-3 py-1.5 rounded-xl bg-[#EEF2F7] text-[#22252A] font-mono text-xs font-medium border border-[rgba(34,37,42,0.04)]"
                        >
                          {skill}
                        </motion.span>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
