"use client";

import React from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import SectionHeading from "@/components/motion/SectionHeading";
import { TIMELINE_CHAPTERS } from "@/lib/about-data";

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;

const chapterIn = (delay: number): Variants => ({
  hidden: (reduced: boolean) => ({ opacity: reduced ? 1 : 0, y: reduced ? 0 : 40 }),
  visible: (reduced: boolean) => ({
    opacity: 1,
    y: 0,
    transition: { duration: reduced ? 0 : 0.85, delay: reduced ? 0 : delay, ease: EXPO_OUT },
  }),
});

export default function Timeline() {
  const reduced = useReducedMotion() ?? false;

  return (
    <section className="w-full my-16 sm:my-24" aria-labelledby="timeline-heading">
      <div className="mb-10 sm:mb-12">
        <SectionHeading
          align="left"
          kicker={
            <div className="inline-flex items-center gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#22252A]">
                03 // PARCOURS
              </span>
              <span className="h-3 w-px bg-[rgba(34,37,42,0.15)]" />
              <span className="font-mono text-[11px] text-[#6B7480] uppercase tracking-wider">
                Chapitre par chapitre
              </span>
            </div>
          }
          title="Mon parcours en chapitres"
          subtitle="Un cheminement autodidacte guidé par la pratique concrète et la volonté de construire des outils pérennes."
        />
      </div>

      {/* Ligne chronologique des chapitres */}
      <div className="relative border-l-2 border-[rgba(34,37,42,0.12)] ml-4 sm:ml-6 pl-6 sm:pl-10 space-y-10 sm:space-y-12">
        {/* La ligne se dessine de haut en bas à la première entrée */}
        <motion.div
          initial={reduced ? { scaleY: 1 } : { scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: reduced ? 0 : 1.2, ease: EXPO_OUT }}
          className="absolute left-[-2px] top-0 bottom-0 w-[2px] origin-top bg-[#22252A]"
          aria-hidden="true"
        />

        {TIMELINE_CHAPTERS.map((chap, index) => (
          <motion.div
            key={chap.number}
            custom={reduced}
            variants={chapterIn(Math.min(index * 0.14, 0.42))}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-70px" }}
            className="relative"
          >
            {/* Puce circulaire en relief alignée sur la ligne verticale — pop élastique */}
            <motion.span
              initial={reduced ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true, margin: "-70px" }}
              transition={{
                type: "spring",
                stiffness: 340,
                damping: 16,
                delay: reduced ? 0 : Math.min(index * 0.14, 0.42) + 0.2,
              }}
              className="absolute -left-[31px] sm:-left-[47px] top-1.5 w-4 h-4 rounded-full bg-white border-2 border-[#22252A] shadow-pill-relief"
              aria-hidden="true"
            />

            <motion.div
              whileHover={reduced ? undefined : { y: -4 }}
              transition={{ type: "spring", stiffness: 300, damping: 24 }}
              className="rounded-[24px] bg-white border border-white/95 p-6 sm:p-8 shadow-contact-card"
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#6B7480] uppercase tracking-wider">
                    Chapitre {chap.number}
                  </span>
                  <span className="h-2 w-px bg-[#22252A]/20" />
                  <span className="font-mono text-xs font-semibold text-[#22252A]">
                    {chap.period}
                  </span>
                </div>
              </div>

              <h3 className="font-display font-bold text-lg sm:text-xl text-[#22252A] tracking-tight mb-3">
                {chap.title}
              </h3>

              <p className="font-text text-xs sm:text-sm text-[#4A5663] leading-relaxed mb-4">
                {chap.description}
              </p>

              <ul className="space-y-2 pt-3 border-t border-[rgba(34,37,42,0.06)]">
                {chap.highlights.map((h, i) => (
                  <motion.li
                    key={i}
                    initial={reduced ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-70px" }}
                    transition={{
                      duration: reduced ? 0 : 0.45,
                      delay: reduced ? 0 : Math.min(index * 0.14, 0.42) + 0.3 + Math.min(i, 3) * 0.05,
                      ease: EXPO_OUT,
                    }}
                    className="font-text text-xs text-[#6B7480] flex items-start gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#22252A] shrink-0 mt-1.5" />
                    <span className="leading-relaxed">{h}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
