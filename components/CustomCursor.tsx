"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { MOTION_CONFIG } from "@/lib/motion-config";

/**
 * Curseur personnalisé subtil et contextuel (desktop / pointeur fin uniquement).
 *
 * - Complètement inactif sur écran tactile (`pointer: coarse`) et sous `prefers-reduced-motion`.
 * - Suit la souris via `gsap.quickTo` (performances 60 fps, pas de re-render React).
 * - Affiche un libellé contextuel quand l'élément survolé porte `data-cursor="Voir"`.
 */
export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!MOTION_CONFIG.cursor.enabled) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;

    if (prefersReduced || !isFinePointer) return;

    setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const xDot = gsap.quickTo(dot, "x", {
      duration: MOTION_CONFIG.cursor.followDuration * 0.45,
      ease: "power3.out",
    });
    const yDot = gsap.quickTo(dot, "y", {
      duration: MOTION_CONFIG.cursor.followDuration * 0.45,
      ease: "power3.out",
    });
    const xRing = gsap.quickTo(ring, "x", {
      duration: MOTION_CONFIG.cursor.ringDuration,
      ease: "power3.out",
    });
    const yRing = gsap.quickTo(ring, "y", {
      duration: MOTION_CONFIG.cursor.ringDuration,
      ease: "power3.out",
    });

    let isVisible = false;

    const onMove = (e: PointerEvent) => {
      if (!isVisible) {
        isVisible = true;
        gsap.to([dot, ring], { opacity: 1, duration: 0.25 });
      }
      xDot(e.clientX);
      yDot(e.clientY);
      xRing(e.clientX);
      yRing(e.clientY);
    };

    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const cursorTarget = target.closest("[data-cursor]") as HTMLElement | null;
      if (cursorTarget) {
        setLabel(cursorTarget.dataset.cursor || "Voir");
        gsap.to(ring, {
          scale: MOTION_CONFIG.cursor.hoverScale,
          backgroundColor: "rgba(217, 32, 39, 0.94)",
          borderColor: "rgba(217, 32, 39, 0.94)",
          duration: 0.28,
          ease: "power3.out",
        });
        gsap.to(dot, { scale: 0, duration: 0.2 });
        return;
      }

      const interactive = target.closest(
        'a, button, [role="button"], input, textarea, select'
      );
      if (interactive) {
        setLabel(null);
        gsap.to(ring, {
          scale: 1.55,
          backgroundColor: "rgba(217, 32, 39, 0.08)",
          borderColor: "rgba(217, 32, 39, 0.65)",
          duration: 0.25,
          ease: "power3.out",
        });
        gsap.to(dot, { scale: 0.6, duration: 0.2 });
      } else {
        setLabel(null);
        gsap.to(ring, {
          scale: 1,
          backgroundColor: "transparent",
          borderColor: "rgba(20, 19, 15, 0.28)",
          duration: 0.25,
          ease: "power3.out",
        });
        gsap.to(dot, { scale: 1, duration: 0.2 });
      }
    };

    const onLeave = () => {
      isVisible = false;
      gsap.to([dot, ring], { opacity: 0, duration: 0.2 });
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseover", onOver, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[80]">
      <div
        ref={ringRef}
        className="fixed left-0 top-0 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-outline-strong opacity-0 will-change-transform"
      >
        {label ? (
          <span className="font-mono text-[6px] font-bold uppercase tracking-[0.12em] text-white">
            {label}
          </span>
        ) : null}
      </div>
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent opacity-0 will-change-transform"
      />
    </div>
  );
}
