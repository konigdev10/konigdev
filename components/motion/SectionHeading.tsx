"use client";

import React from "react";
import {
  motion,
  useReducedMotion,
  type Variants,
} from "framer-motion";

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;

type SectionHeadingProps = {
  /** Badge ou label mono au-dessus du titre (déjà stylé par l'appelant). */
  kicker: React.ReactNode;
  /** Titre principal : découpé en mots qui montent derrière un masque. */
  title: string;
  /** Segment serif ajouté après le titre, animé dans la même salve. */
  titleAccent?: string;
  /** Classes du h2, pour respecter la typographie de chaque section. */
  titleClassName?: string;
  /** Classes du segment accent (em serif). */
  accentClassName?: string;
  /** Phrase d'introduction sous le titre. */
  subtitle?: string;
  align?: "center" | "left";
  className?: string;
  /** Niveau de titre : h1 pour les en-têtes de page, h2 sinon. */
  headingLevel?: "h1" | "h2";
};

type WordCustom = { index: number; reduced: boolean };

const blockVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: (reduced: boolean) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: reduced ? 0 : 0.6,
      delay: reduced ? 0 : 0.08,
      ease: "easeOut" as const,
    },
  }),
};

const wordVariants: Variants = {
  hidden: ({ reduced }: WordCustom) => ({
    y: reduced ? "0%" : "112%",
  }),
  visible: ({ index, reduced }: WordCustom) => ({
    y: "0%",
    transition: {
      duration: reduced ? 0 : 0.85,
      delay: reduced ? 0 : 0.15 + index * 0.055,
      ease: EXPO_OUT,
    },
  }),
};

const subtitleVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: (reduced: boolean) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: reduced ? 0 : 0.6,
      delay: reduced ? 0 : 0.55,
      ease: "easeOut" as const,
    },
  }),
};

type Word = { text: string; accent: boolean };

export default function SectionHeading({
  kicker,
  title,
  titleAccent,
  titleClassName = "font-display font-black text-3xl sm:text-4xl lg:text-[44px] tracking-tight leading-tight text-[#22252A]",
  accentClassName = "font-serif italic font-normal text-primary not-italic",
  subtitle,
  align = "center",
  className,
  headingLevel = "h2",
}: SectionHeadingProps) {
  const reduced = useReducedMotion() ?? false;
  const MotionHeading = motion[headingLevel] as typeof motion.h2;

  const words: Word[] = [
    ...title
      .trim()
      .split(/\s+/)
      .map((text) => ({ text, accent: false })),
    ...(titleAccent
      ? titleAccent
          .trim()
          .split(/\s+/)
          .map((text) => ({ text, accent: true }))
      : []),
  ];

  return (
    <motion.div
      className={`${align === "center" ? "text-center mx-auto" : "text-left"} ${className ?? ""}`}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
    >
      <motion.div className="mb-3" variants={blockVariants} custom={reduced}>
        {kicker}
      </motion.div>

      <MotionHeading className={titleClassName}>
        <span className="sr-only">
          {title}
          {titleAccent ? ` ${titleAccent}` : ""}
        </span>
        <span aria-hidden="true">
          {words.map((word, index) => (
            <span
              key={`${word.text}-${index}`}
              className="inline-block overflow-hidden align-top pb-[0.12em] -mb-[0.12em]"
            >
              <motion.span
                className={`block will-change-transform ${word.accent ? accentClassName : ""}`}
                variants={wordVariants}
                custom={{ index, reduced }}
              >
                {word.text}
                {"\u00A0"}
              </motion.span>
            </span>
          ))}
        </span>
      </MotionHeading>

      {subtitle && (
        <motion.p
          className="font-text text-sm sm:text-base text-[#4A5663] max-w-[56ch] mx-auto leading-relaxed"
          variants={subtitleVariants}
          custom={reduced}
        >
          {subtitle}
        </motion.p>
      )}
    </motion.div>
  );
}
