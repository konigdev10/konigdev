"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter, usePathname } from "next/navigation";
import { motion } from "framer-motion";

/* ═══════════════════════════════════════════════════════════════════
   TRANSITION « RIDEAU » ENTRE LES PAGES
   Réutilise l'ADN visuel du preloader : six panneaux verticaux sombres
   qui montent en cascade (ease [0.76,0,0.24,1]), trame fine + wordmark.
   Cycle : idle → covering (les panneaux montent) → push de la route
   → revealing (les panneaux continuent leur ascension et révèlent la
   nouvelle page) → idle.
   ═══════════════════════════════════════════════════════════════════ */

type TransitionPhase = "idle" | "covering" | "revealing";

type TransitionContextValue = {
  /** Lance la transition rideau puis navigue. `null` hors du provider. */
  navigate: ((href: string) => void) | null;
  /** Vrai pendant que le rideau est à l'écran (covering ou revealing). */
  isTransitioning: boolean;
  /** Phase courante, pour chorégraphier les entrées de page (template). */
  phase: TransitionPhase;
};

const TransitionContext = createContext<TransitionContextValue>({
  navigate: null,
  isTransitioning: false,
  phase: "idle",
});

export function usePageTransition() {
  return useContext(TransitionContext);
}

/* ── Constantes de chorégraphie (alignées sur le preloader) ──────── */
const PANEL_COUNT = 6;
const PANEL_EASE = [0.76, 0, 0.24, 1] as const;
/** Durée de montée d'un panneau + décalage de cascade. */
const COVER_DURATION = 0.5;
const COVER_STAGGER = 0.045;
/** Fin de la couverture : dernier panneau posé ≈ 0.5 + 5 × 0.045 ≈ 0.72s. */
const COVER_TOTAL_MS = (COVER_DURATION + COVER_STAGGER * (PANEL_COUNT - 1)) * 1000;
const REVEAL_DURATION = 0.72;
const REVEAL_STAGGER = 0.055;
const REVEAL_TOTAL_MS = (REVEAL_DURATION + REVEAL_STAGGER * (PANEL_COUNT - 1)) * 1000;
/** Sécurité : si la route ne change pas (nav annulée), on rouvre quand même. */
const REVEAL_FALLBACK_MS = 1600;

export default function TransitionProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<TransitionPhase>("idle");
  const phaseRef = useRef<TransitionPhase>("idle");
  const pendingHref = useRef<string | null>(null);
  const fallbackTimer = useRef<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const setPhaseSafe = useCallback((next: TransitionPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  /* Respect de prefers-reduced-motion : navigation directe, pas de rideau. */
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const handleChange = (event: MediaQueryListEvent) =>
      setReducedMotion(event.matches);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  /* Le rideau doit aussi verrouiller le défilement doux (Lenis). */
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("konigdev:transition-lock", {
        detail: phase !== "idle",
      })
    );
  }, [phase]);

  const navigate = useCallback(
    (href: string) => {
      if (phaseRef.current !== "idle") return;
      if (reducedMotion) {
        router.push(href);
        return;
      }
      pendingHref.current = href;
      setPhaseSafe("covering");
    },
    [reducedMotion, router, setPhaseSafe]
  );

  /* Rideau posé → navigation réelle sous les panneaux. */
  useEffect(() => {
    if (phase !== "covering") return;
    const timer = window.setTimeout(() => {
      const href = pendingHref.current;
      if (href) router.push(href);
      /* Filet de sécurité : si la route ne change pas, on rouvre. */
      fallbackTimer.current = window.setTimeout(() => {
        if (phaseRef.current === "covering") setPhaseSafe("revealing");
      }, REVEAL_FALLBACK_MS);
    }, COVER_TOTAL_MS);
    return () => window.clearTimeout(timer);
  }, [phase, router, setPhaseSafe]);

  /* La route a changé → les panneaux repartent vers le haut. */
  useEffect(() => {
    if (phaseRef.current === "covering") {
      if (fallbackTimer.current !== null) {
        window.clearTimeout(fallbackTimer.current);
        fallbackTimer.current = null;
      }
      setPhaseSafe("revealing");
    }
  }, [pathname, setPhaseSafe]);

  /* Révélation terminée → retour au repos. */
  useEffect(() => {
    if (phase !== "revealing") return;
    const timer = window.setTimeout(
      () => setPhaseSafe("idle"),
      REVEAL_TOTAL_MS + 60
    );
    return () => window.clearTimeout(timer);
  }, [phase, setPhaseSafe]);

  const contextValue: TransitionContextValue = {
    navigate,
    isTransitioning: phase !== "idle",
    phase,
  };

  return (
    <TransitionContext.Provider value={contextValue}>
      {children}

      {/* ── LE RIDEAU ────────────────────────────────────────────── */}
      {phase !== "idle" && (
        <div
          className="fixed inset-0 z-[9000] overflow-hidden"
          role="presentation"
          aria-hidden="true"
        >
          {/* Panneaux sombres, cascade ascendante continue */}
          <div className="absolute inset-0 z-0 flex">
            {Array.from({ length: PANEL_COUNT }).map((_, index) => (
              <motion.div
                key={index}
                className={`h-full flex-1 ${
                  index % 2 === 0 ? "bg-[#0A0B0D]" : "bg-[#0C0D11]"
                } ${index < PANEL_COUNT - 1 ? "border-r border-white/[0.045]" : ""}`}
                initial={{ y: "101%" }}
                animate={{ y: phase === "covering" ? "0%" : "-101%" }}
                transition={{
                  duration: phase === "covering" ? COVER_DURATION : REVEAL_DURATION,
                  delay:
                    (phase === "covering" ? COVER_STAGGER : REVEAL_STAGGER) * index,
                  ease: PANEL_EASE,
                }}
              />
            ))}
          </div>

          {/* Trame fine + halo doux, écho du preloader */}
          <div
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
            }}
          />
          <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_60%_45%_at_50%_38%,rgba(255,255,255,0.06),transparent_70%)]" />

          {/* Wordmark + hairline de progression pendant la couverture */}
          <motion.div
            className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-6 px-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: phase === "covering" ? 1 : 0 }}
            transition={{
              duration: 0.3,
              delay: phase === "covering" ? 0.32 : 0,
              ease: "easeOut",
            }}
          >
            <motion.p
              className="font-mono text-[11px] uppercase tracking-[0.5em] text-white/60 sm:text-xs"
              initial={{ y: 10 }}
              animate={{ y: phase === "covering" ? 0 : -10 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              konig.dev
            </motion.p>
            <div className="relative h-px w-[min(52vw,320px)] bg-white/10">
              <motion.div
                className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-white/40 via-white/80 to-white"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: phase === "covering" ? 1 : 0 }}
                transition={{
                  duration: COVER_DURATION,
                  delay: COVER_STAGGER * 2,
                  ease: PANEL_EASE,
                }}
              />
            </div>
          </motion.div>
        </div>
      )}
    </TransitionContext.Provider>
  );
}
