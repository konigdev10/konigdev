"use client";

import Image from "next/image";
import { motion, type Variants } from "framer-motion";
import {
  PRELOADER_EXIT_DURATION_SECONDS,
  PRELOADER_REDUCED_EXIT_SECONDS,
  PRELOADER_STAGES,
} from "@/components/preloaderConfig";

type PreloaderProps = {
  progress: number;
  reducedMotion: boolean;
  /** Progression terminée : l'intro attend un geste (scroll) pour sortir. */
  ready: boolean;
  onSkip: () => void;
};

type MotionCustom = { index: number; reduced: boolean };

/** L'écran est composé de panneaux verticaux qui se lèvent en cascade à la sortie. */
const PANEL_COUNT = 6;

/** « KONIGDEV » : les trois dernières lettres reprennent le chrome du hero. */
const WORDMARK = ["K", "O", "N", "I", "G", "D", "E", "V"];
const CHROME_START = 5;

const overlayVariants: Variants = {
  hidden: { opacity: 1 },
  visible: { opacity: 1 },
  exit: (reducedMotion: boolean) => ({
    opacity: reducedMotion ? 0 : 1,
    transition: {
      duration: reducedMotion
        ? PRELOADER_REDUCED_EXIT_SECONDS
        : PRELOADER_EXIT_DURATION_SECONDS,
      ease: "easeOut" as const,
    },
  }),
};

const panelVariants: Variants = {
  visible: { y: "0%" },
  exit: ({ index, reduced }: MotionCustom) => ({
    y: reduced ? "0%" : "-101%",
    transition: {
      duration: reduced ? 0 : 0.72,
      delay: reduced ? 0 : 0.08 + index * 0.055,
      ease: [0.76, 0, 0.24, 1] as const,
    },
  }),
};

/** Trame, halo et formes flottantes : s'effacent avant la levée des panneaux. */
const decorVariants: Variants = {
  visible: { opacity: 1 },
  exit: { opacity: 0, transition: { duration: 0.3, ease: "easeOut" as const } },
};

const contentVariants: Variants = {
  visible: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: (reducedMotion: boolean) => ({
    opacity: 0,
    y: reducedMotion ? 0 : -26,
    filter: reducedMotion ? "blur(0px)" : "blur(14px)",
    transition: { duration: reducedMotion ? 0 : 0.34, ease: "easeIn" as const },
  }),
};

const fadeUp = (delay: number): Variants => ({
  hidden: { opacity: 0, y: 12 },
  visible: (reducedMotion: boolean) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: reducedMotion ? 0 : 0.7,
      delay: reducedMotion ? 0 : delay,
      ease: "easeOut" as const,
    },
  }),
  exit: { opacity: 0, transition: { duration: 0.18, ease: "easeIn" as const } },
});

const kickerVariants = fadeUp(0.35);
const headerVariants = fadeUp(0.55);
const controlVariants = fadeUp(0.75);
const skipVariants = fadeUp(0.8);

const letterVariants: Variants = {
  hidden: ({ reduced }: MotionCustom) => ({
    y: reduced ? "0%" : "115%",
    rotate: reduced ? 0 : 7,
  }),
  visible: ({ index, reduced }: MotionCustom) => ({
    y: "0%",
    rotate: 0,
    transition: {
      duration: reduced ? 0 : 0.9,
      delay: reduced ? 0 : 0.2 + index * 0.05,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  }),
};

/** L'interlettrage se resserre pendant que les lettres montent. */
const trackingVariants: Variants = {
  hidden: { letterSpacing: "0.16em" },
  visible: (reducedMotion: boolean) => ({
    letterSpacing: "-0.02em",
    transition: {
      duration: reducedMotion ? 0 : 1.2,
      delay: reducedMotion ? 0 : 0.15,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  }),
};

function getStageIndex(progress: number) {
  if (progress < 18) return 0;
  if (progress < 38) return 1;
  if (progress < 60) return 2;
  if (progress < 82) return 3;
  return 4;
}

export default function Preloader({
  progress,
  reducedMotion,
  ready,
  onSkip,
}: PreloaderProps) {
  const stage =
    progress >= 100
      ? "Initialisation terminée — bienvenue."
      : PRELOADER_STAGES[getStageIndex(progress)];
  const displayPercent = String(Math.floor(progress)).padStart(3, "0");

  return (
    <motion.div
      className="fixed inset-0 z-[10000] overflow-hidden"
      custom={reducedMotion}
      variants={overlayVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      aria-label="Introduction KoniGDeV"
    >
      {/* ===== PANNEAUX : fond de l'écran + sortie en cascade ===== */}
      <div className="absolute inset-0 z-0 flex" aria-hidden="true">
        {Array.from({ length: PANEL_COUNT }).map((_, index) => (
          <motion.div
            key={index}
            className={`h-full flex-1 ${
              index % 2 === 0 ? "bg-[#0A0B0D]" : "bg-[#0C0D11]"
            } ${index < PANEL_COUNT - 1 ? "border-r border-white/[0.045]" : ""}`}
            variants={panelVariants}
            custom={{ index, reduced: reducedMotion }}
          />
        ))}
      </div>

      {/* ===== TRAME + HALO (déco, s'effacent à la sortie) ===== */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
        variants={decorVariants}
        aria-hidden="true"
      />
      <motion.div
        className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_60%_45%_at_50%_32%,rgba(255,255,255,0.08),transparent_70%)]"
        variants={decorVariants}
        aria-hidden="true"
      />

      {/* ===== CONTENU CENTRAL : kicker + wordmark + barre de contrôle ===== */}
      <motion.div
        className="absolute inset-0 z-20 flex flex-col items-center justify-center px-5"
        custom={reducedMotion}
        variants={contentVariants}
      >
        {/* Formes chromées flottantes, écho aux décors 3D du hero */}
        <motion.div
          className="pointer-events-none absolute left-[9%] top-[16%] hidden sm:block"
          variants={decorVariants}
          aria-hidden="true"
        >
          <motion.div
            className="w-12 opacity-30"
            animate={{ y: [0, -12, 0], rotate: [0, 6, 0] }}
            transition={{ duration: 7, ease: "easeInOut", repeat: Infinity }}
          >
            <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="introTorusChrome" x1="10%" y1="10%" x2="90%" y2="90%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="20%" stopColor="#E2E8F0" />
                  <stop offset="45%" stopColor="#94A3B8" />
                  <stop offset="70%" stopColor="#FFFFFF" />
                  <stop offset="90%" stopColor="#64748B" />
                  <stop offset="100%" stopColor="#334155" />
                </linearGradient>
              </defs>
              <path
                d="M50 14 C30.12 14 14 30.12 14 50 C14 69.88 30.12 86 50 86 C69.88 86 86 69.88 86 50 C86 30.12 69.88 14 50 14 Z M50 28 C62.15 28 72 37.85 72 50 C72 62.15 62.15 72 50 72 C37.85 72 28 62.15 28 50 C28 37.85 37.85 28 50 28 Z"
                fill="url(#introTorusChrome)"
              />
            </svg>
          </motion.div>
        </motion.div>
        <motion.div
          className="pointer-events-none absolute bottom-[24%] right-[10%] hidden sm:block"
          variants={decorVariants}
          aria-hidden="true"
        >
          <motion.div
            className="w-6 opacity-25"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 5.5, ease: "easeInOut", repeat: Infinity, delay: 1 }}
          >
            <svg viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <radialGradient id="introSphereChrome" cx="30%" cy="28%" r="70%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="35%" stopColor="#E2E8F0" />
                  <stop offset="75%" stopColor="#64748B" />
                  <stop offset="100%" stopColor="#334155" />
                </radialGradient>
              </defs>
              <circle cx="25" cy="25" r="22" fill="url(#introSphereChrome)" />
            </svg>
          </motion.div>
        </motion.div>

        {/* Kicker éditorial */}
        <motion.p
          className="mb-5 font-mono text-[9px] uppercase tracking-[0.4em] text-white/45 sm:mb-6 sm:text-[11px] sm:tracking-[0.5em]"
          variants={kickerVariants}
          custom={reducedMotion}
        >
          Esdras Thychel Mbouloukoue
        </motion.p>

        {/* Wordmark : lettres masquées qui montent, chrome sur « DEV » */}
        <motion.h1
          className="whitespace-nowrap font-display font-black uppercase leading-[0.95] text-[clamp(2.5rem,11vw,8.5rem)] text-white"
          variants={trackingVariants}
          custom={reducedMotion}
        >
          <span className="sr-only">KONIGDEV</span>
          {WORDMARK.map((letter, index) => (
            <span
              key={`${letter}-${index}`}
              aria-hidden="true"
              className="inline-block overflow-hidden align-top"
            >
              <motion.span
                className="block will-change-transform"
                variants={letterVariants}
                custom={{ index, reduced: reducedMotion }}
              >
                {index >= CHROME_START ? (
                  <motion.span
                    className="block bg-[linear-gradient(135deg,#FFFFFF_0%,#E2E8F0_25%,#94A3B8_48%,#FFFFFF_66%,#64748B_86%,#334155_100%)] bg-[length:200%_100%] bg-clip-text text-transparent"
                    style={{ backgroundPosition: "0% 50%" }}
                    animate={
                      ready ? { backgroundPosition: ["0% 50%", "100% 50%"] } : undefined
                    }
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      repeatType: "mirror",
                      ease: "easeInOut",
                    }}
                  >
                    {letter}
                  </motion.span>
                ) : (
                  letter
                )}
              </motion.span>
            </span>
          ))}
        </motion.h1>

        {/* Barre de contrôle : progression + état */}
        <motion.div
          className="mt-7 w-[min(76vw,540px)] sm:mt-9"
          variants={controlVariants}
          custom={reducedMotion}
        >
          <div className="relative h-px bg-white/10">
            <motion.div
              className={`absolute inset-0 origin-left rounded-full bg-gradient-to-r from-white/40 via-white/80 to-white ${
                ready ? "shadow-[0_0_16px_rgba(255,255,255,0.4)]" : ""
              }`}
              style={{ scaleX: progress / 100 }}
            />
            <span
              className="absolute top-1/2 h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_14px_3px_rgba(255,255,255,0.45)]"
              style={{ left: `${progress}%` }}
            />
          </div>
          <div className="mt-3.5 flex items-center justify-between gap-4">
            <span className="flex min-w-0 items-center gap-2.5 font-mono text-[9px] uppercase tracking-[0.2em] text-white/50 sm:text-[10px]">
              <span
                className="h-1 w-1 shrink-0 animate-pulse rounded-full bg-white/70"
                aria-hidden="true"
              />
              <span role="status" aria-live="polite" className="truncate">
                {stage}
              </span>
            </span>
            <span className="font-mono text-[10px] tabular-nums text-white/85 sm:text-xs">
              {displayPercent}%
            </span>
          </div>
        </motion.div>

        {/* Invitation au scroll : apparaît quand la progression est terminée */}
        <motion.div
          className="mt-8 flex flex-col items-center gap-3 sm:mt-10"
          initial={false}
          animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <span
            className="relative block h-8 w-px overflow-hidden bg-white/15"
            aria-hidden="true"
          >
            <motion.span
              className="absolute -left-[1px] top-0 block h-2 w-[3px] rounded-full bg-white"
              animate={{ y: [-6, 12, 30], opacity: [0, 1, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            />
          </span>
          <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-white/60 sm:text-[10px]">
            Défiler pour entrer
          </p>
        </motion.div>
      </motion.div>

      {/* ===== BARRE HAUTE ===== */}
      <motion.header
        className="absolute inset-x-0 top-0 z-30 flex items-center gap-2.5 px-6 pt-6 sm:px-10 sm:pt-7"
        variants={headerVariants}
        custom={reducedMotion}
      >
        <div className="relative h-4 w-4 shrink-0 opacity-80">
          <Image
            src="/logo-white.png"
            alt="Logo KoniG.dev"
            fill
            sizes="16px"
            className="object-contain"
          />
        </div>
        <span className="font-mono text-[10px] text-white/55 sm:text-xs">
          konigdev — portfolio
        </span>
        <span className="ml-auto font-mono text-[10px] text-white/35 sm:text-xs">
          Brazzaville — {new Date().getFullYear()}
        </span>
      </motion.header>

      {/* ===== PASSER ===== */}
      <motion.button
        type="button"
        onClick={onSkip}
        className="absolute bottom-5 right-5 z-30 rounded-full border border-white/20 px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-white/70 transition-colors hover:border-white/60 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:bottom-7 sm:right-9 sm:text-xs"
        variants={skipVariants}
        custom={reducedMotion}
      >
        {ready ? "Entrer" : "Passer"}
      </motion.button>
    </motion.div>
  );
}
