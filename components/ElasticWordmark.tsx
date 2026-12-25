"use client";

import { useEffect, useRef } from "react";

type ElasticWordmarkProps = Readonly<{
  text: string;
  className?: string;
}>;

interface LetterSpring {
  y: number;
  vy: number;
  scaleY: number;
  vScaleY: number;
  scaleX: number;
  vScaleX: number;
  skew: number;
  vSkew: number;
  tint: number;
}

/**
 * Wordmark élastique & fluide (effet ressort + onde d'eau).
 *
 * - Physique ressort amortie par lettre (requestAnimationFrame, zéro re-render React).
 * - Conservation de volume façon caoutchouc / eau : quand une lettre s'étire
 *   verticalement (scaleY), elle s'affine légèrement horizontalement (scaleX).
 * - Le mouvement horizontal de la souris incline les lettres (skewX) comme un courant.
 * - S'endort automatiquement quand les lettres reviennent au repos (0 % CPU au repos).
 * - Respecte strictement `prefers-reduced-motion: reduce`.
 */
export default function ElasticWordmark({
  text,
  className,
}: ElasticWordmarkProps) {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const letterRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const letters = text.split("");

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const springs: LetterSpring[] = letters.map(() => ({
      y: 0,
      vy: 0,
      scaleY: 1,
      vScaleY: 0,
      scaleX: 1,
      vScaleX: 0,
      skew: 0,
      vSkew: 0,
      tint: 0,
    }));

    // État du pointeur et de l'onde
    let hovering = false;
    let pointerX = 0;
    let pointerY = 0;
    let lastPointerX = 0;
    let pointerVelX = 0;
    let waveTime = 0;
    let focusWaveProgress = -1;
    let rafId: number | null = null;

    // Couleurs RVB : blanc chaud (#F5F3EE) → rouge signal (#D92027)
    const baseR = 245,
      baseG = 243,
      baseB = 238;
    const accentR = 217,
      accentG = 32,
      accentB = 39;

    const stiffness = 0.085; // Souplesse élastique (plus bas = plus mou / liquide)
    const damping = 0.78; // Amortissement (plus haut = plus d'oscillations d'eau)

    const startLoop = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const tick = () => {
      waveTime += 0.085;
      // Lisse la vélocité horizontale de la souris
      pointerVelX *= 0.86;

      const isFocusWave = focusWaveProgress >= 0;
      if (isFocusWave) {
        focusWaveProgress += 0.022;
        if (focusWaveProgress > 1.6) focusWaveProgress = -1;
      }

      let maxEnergy = 0;

      for (let i = 0; i < letters.length; i++) {
        const el = letterRefs.current[i];
        const s = springs[i];
        if (!el) continue;

        let targetY = 0;
        let targetScaleY = 1;
        let targetScaleX = 1;
        let targetSkew = 0;
        let targetTint = 0;

        if (hovering) {
          const rect = el.getBoundingClientRect();
          const cx = rect.left + rect.width * 0.5;
          const cy = rect.top + rect.height * 0.5;
          const dx = pointerX - cx;
          const dy = pointerY - cy;

          // Courbe gaussienne large pour entraîner les lettres voisines comme de l'eau
          const spread = Math.max(rect.width * 2.2, 130);
          const influence = Math.exp(-(dx * dx) / (2 * spread * spread));

          // Onde fluide qui traverse le mot
          const ripple = Math.sin(waveTime - i * 0.58) * influence;

          // Direction verticale douce selon que la souris est au-dessus ou en dessous
          const vertPull = Math.max(-1, Math.min(1, dy / Math.max(rect.height, 60)));

          targetY = vertPull * 18 * influence + ripple * 10;
          // Étirement élastique (conservation visuelle du volume)
          const stretch = influence * 0.22 + ripple * 0.07;
          targetScaleY = 1 + stretch;
          targetScaleX = 1 - stretch * 0.42;
          // Inclinaison fluide suivant le courant horizontal de la souris
          targetSkew = Math.max(-16, Math.min(16, -pointerVelX * 0.38)) * influence;
          targetTint = Math.min(1, influence * 1.15);
        } else if (isFocusWave) {
          // Onde douce au focus clavier
          const normalized = i / Math.max(letters.length - 1, 1);
          const dist = normalized - (focusWaveProgress - 0.3);
          const influence = Math.exp(-(dist * dist) / 0.045);
          targetY = -16 * influence;
          targetScaleY = 1 + 0.16 * influence;
          targetScaleX = 1 - 0.07 * influence;
          targetTint = influence;
        }

        // Intégration ressort amorti pour chaque propriété
        s.vy = (s.vy + (targetY - s.y) * stiffness) * damping;
        s.y += s.vy;

        s.vScaleY = (s.vScaleY + (targetScaleY - s.scaleY) * stiffness) * damping;
        s.scaleY += s.vScaleY;

        s.vScaleX = (s.vScaleX + (targetScaleX - s.scaleX) * stiffness) * damping;
        s.scaleX += s.vScaleX;

        s.vSkew = (s.vSkew + (targetSkew - s.skew) * stiffness) * damping;
        s.skew += s.vSkew;

        // Fondu de couleur ultra-doux
        s.tint += (targetTint - s.tint) * 0.1;

        el.style.transform = `translate3d(0, ${s.y.toFixed(2)}px, 0) scale(${s.scaleX.toFixed(4)}, ${s.scaleY.toFixed(4)}) skewX(${s.skew.toFixed(2)}deg)`;

        const r = Math.round(baseR + (accentR - baseR) * s.tint);
        const g = Math.round(baseG + (accentG - baseG) * s.tint);
        const b = Math.round(baseB + (accentB - baseB) * s.tint);
        el.style.color = `rgb(${r}, ${g}, ${b})`;

        const energy =
          Math.abs(s.y) +
          Math.abs(s.vy) +
          Math.abs(s.scaleY - 1) * 50 +
          Math.abs(s.vScaleY) * 50 +
          Math.abs(s.skew) +
          s.tint * 10;
        if (energy > maxEnergy) maxEnergy = energy;
      }

      if (hovering || isFocusWave || maxEnergy > 0.08) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        // Nettoie les styles inline une fois totalement au repos
        for (let i = 0; i < letters.length; i++) {
          const el = letterRefs.current[i];
          if (el) {
            el.style.transform = "";
            el.style.color = "";
          }
        }
        rafId = null;
      }
    };

    const onPointerEnter = (e: PointerEvent) => {
      hovering = true;
      pointerX = e.clientX;
      pointerY = e.clientY;
      lastPointerX = e.clientX;
      pointerVelX = 0;
      startLoop();
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerVelX = Math.max(-42, Math.min(42, e.clientX - lastPointerX));
      lastPointerX = e.clientX;
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (!hovering) hovering = true;
      startLoop();
    };

    const onPointerLeave = () => {
      hovering = false;
      startLoop();
    };

    const onFocus = () => {
      focusWaveProgress = 0;
      startLoop();
    };

    container.addEventListener("pointerenter", onPointerEnter);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerleave", onPointerLeave);
    container.addEventListener("focus", onFocus);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      container.removeEventListener("pointerenter", onPointerEnter);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      container.removeEventListener("focus", onFocus);
    };
  }, [letters]);

  return (
    <p
      ref={containerRef}
      tabIndex={0}
      className={className}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex items-baseline">
        {letters.map((char, index) => (
          <span
            key={`${char}-${index}`}
            ref={(el) => {
              letterRefs.current[index] = el;
            }}
            className="inline-block origin-bottom will-change-transform"
          >
            {char}
          </span>
        ))}
      </span>
    </p>
  );
}
