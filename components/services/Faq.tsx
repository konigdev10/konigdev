"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import SectionHeading from "@/components/motion/SectionHeading";
import { FAQ_ITEMS } from "@/lib/services-data";

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;

export default function Faq() {
  const reduced = useReducedMotion() ?? false;
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <section className="w-full my-20 sm:my-28" aria-labelledby="faq-heading">
      <div className="mb-12">
        <SectionHeading
          align="left"
          kicker={
            <div className="inline-flex items-center gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#22252A]">
                04 // FAQ
              </span>
              <span className="h-3 w-px bg-[rgba(34,37,42,0.15)]" />
              <span className="font-mono text-[11px] text-[#6B7480] uppercase tracking-wider">
                Les réponses avant de démarrer
              </span>
            </div>
          }
          title="Questions fréquentes"
          subtitle="Les réponses aux interrogations les plus courantes avant de lancer une collaboration."
        />
      </div>

      <div className="space-y-4 max-w-4xl">
        {FAQ_ITEMS.map((item, index) => {
          const isOpen = openId === item.id;
          const panelId = `faq-panel-${item.id}`;
          const buttonId = `faq-button-${item.id}`;

          return (
            <motion.div
              key={item.id}
              initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: reduced ? 0 : 0.65,
                delay: reduced ? 0 : Math.min(index * 0.09, 0.36),
                ease: EXPO_OUT,
              }}
              className={`group rounded-[20px] bg-white border border-white/95 p-5 sm:p-6 shadow-contact-card transition-shadow duration-300 ${
                isOpen ? "shadow-soft-card" : ""
              }`}
            >
              <h3>
                <button
                  type="button"
                  id={buttonId}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="w-full flex items-center justify-between gap-4 cursor-pointer select-none text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#22252A] focus-visible:outline-offset-2 rounded-lg"
                >
                  <span className="font-display font-bold text-sm sm:text-base text-[#22252A] tracking-tight">
                    {item.question}
                  </span>
                  {/* Pastille ronde dont le chevron pivote avec un ressort */}
                  <motion.span
                    className="w-8 h-8 rounded-full bg-[#EEF2F7] flex items-center justify-center shrink-0 text-[#22252A]"
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 300,
                      damping: 22,
                    }}
                  >
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </motion.span>
                </button>
              </h3>

              {/* Réponse : hauteur animée, jamais de coupure brutale */}
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    key="faq-content"
                    initial={reduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    transition={{
                      height: { duration: reduced ? 0 : 0.45, ease: EXPO_OUT },
                      opacity: { duration: reduced ? 0 : 0.3, ease: "easeOut" },
                    }}
                    className="overflow-hidden"
                  >
                    <div className="pt-4 mt-3 border-t border-[rgba(34,37,42,0.06)]">
                      <p className="font-text text-xs sm:text-sm text-[#4A5663] leading-relaxed">
                        {item.answer}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
