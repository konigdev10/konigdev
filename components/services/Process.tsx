"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import SectionHeading from "@/components/motion/SectionHeading";
import { PROCESS_STEPS } from "@/lib/services-data";

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;

export default function Process() {
  const reduced = useReducedMotion() ?? false;

  return (
    <section className="w-full my-20 sm:my-28" aria-labelledby="process-heading">
      <div className="mb-12">
        <SectionHeading
          align="left"
          kicker={
            <div className="inline-flex items-center gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#22252A]">
                03 // MÉTHODE
              </span>
              <span className="h-3 w-px bg-[rgba(34,37,42,0.15)]" />
              <span className="font-mono text-[11px] text-[#6B7480] uppercase tracking-wider">
                4 étapes, zéro surprise
              </span>
            </div>
          }
          title="Comment se déroule un projet"
          subtitle="Une méthode en 4 étapes simples, transparente et sans engagement avant la validation écrite du devis."
        />
      </div>

      {/* Grille des 4 étapes — cascade + numéros élastiques */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {PROCESS_STEPS.map((step, index) => (
          <motion.div
            key={step.number}
            initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-70px" }}
            transition={{
              duration: reduced ? 0 : 0.75,
              delay: reduced ? 0 : index * 0.13,
              ease: EXPO_OUT,
            }}
            whileHover={reduced ? undefined : { y: -6 }}
            className="rounded-[24px] bg-white border border-white/95 p-6 sm:p-7 shadow-contact-card flex flex-col justify-between transition-[box-shadow] duration-300"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <motion.span
                  className="font-mono text-2xl font-bold text-[#22252A]"
                  initial={reduced ? { scale: 1, opacity: 1 } : { scale: 0.4, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true, margin: "-70px" }}
                  transition={{
                    type: "spring",
                    stiffness: 280,
                    damping: 17,
                    delay: reduced ? 0 : 0.3 + index * 0.13,
                  }}
                >
                  {step.number}
                </motion.span>
                <motion.span
                  className="font-mono text-[10px] text-[#6B7480] bg-[#EEF2F7] px-2.5 py-1 rounded-full"
                  initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, margin: "-70px" }}
                  transition={{
                    duration: reduced ? 0 : 0.4,
                    delay: reduced ? 0 : 0.42 + index * 0.13,
                    ease: EXPO_OUT,
                  }}
                >
                  {step.duration}
                </motion.span>
              </div>

              <h3 className="font-display font-bold text-base sm:text-lg text-[#22252A] tracking-tight mb-2">
                {step.title}
              </h3>

              <p className="font-text text-xs text-[#4A5663] leading-relaxed">
                {step.description}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
