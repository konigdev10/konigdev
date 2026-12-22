"use client";

import { useEffect, useRef } from "react";
import { MOTION_CONFIG } from "@/lib/motion-config";

/**
 * Orbe géométrique 3D ultra-léger en Canvas 2D (< 3 Ko, zéro Three.js).
 *
 * Projette une sphère de points de Fibonacci en perspective 3D, reliés par
 * des lignes fines orange signal / encre taupe. Réagit doucement à la souris,
 * se met en pause automatiquement hors du viewport (IntersectionObserver) et
 * se désactive si `prefers-reduced-motion: reduce` est activé.
 */
export default function InteractiveOrb() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!MOTION_CONFIG.orb.enabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isMobile = window.innerWidth < 768;
    const count = isMobile
      ? MOTION_CONFIG.orb.pointsMobile
      : MOTION_CONFIG.orb.pointsDesktop;

    // Distribution uniforme de points sur une sphère (Fibonacci lattice)
    const points: Array<{ x: number; y: number; z: number; accent: boolean }> = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      points.push({
        x: Math.cos(theta) * radiusAtY,
        y,
        z: Math.sin(theta) * radiusAtY,
        accent: i % 7 === 0,
      });
    }

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    let rotX = 0.25;
    let rotY = 0;
    let targetRotX = 0.25;
    let targetRotY = 0;
    let pointerActive = false;

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 0.65;
      const ny = (e.clientY / window.innerHeight - 0.5) * 0.65;
      targetRotY = nx;
      targetRotX = 0.25 + ny;
      pointerActive = true;
    };

    if (!isMobile) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    let isInView = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    let rafId = 0;
    const projected: Array<{ sx: number; sy: number; pz: number; accent: boolean }> =
      new Array(count);

    const draw = () => {
      if (isInView) {
        rotY += MOTION_CONFIG.orb.rotationSpeed;
        if (pointerActive) {
          rotX += (targetRotX - rotX) * 0.04;
          rotY += (targetRotY - rotY) * 0.008;
        }

        ctx.clearRect(0, 0, width, height);

        const cx = width * 0.5;
        const cy = height * 0.5;
        const radius = Math.min(width, height) * 0.42;
        const cosX = Math.cos(rotX);
        const sinX = Math.sin(rotX);
        const cosY = Math.cos(rotY);
        const sinY = Math.sin(rotY);

        for (let i = 0; i < count; i++) {
          const p = points[i];
          // Rotation autour de Y puis X
          const x1 = p.x * cosY - p.z * sinY;
          const z1 = p.x * sinY + p.z * cosY;
          const y2 = p.y * cosX - z1 * sinX;
          const z2 = p.y * sinX + z1 * cosX;

          const perspective = 2.6 / (2.6 - z2);
          projected[i] = {
            sx: cx + x1 * radius * perspective,
            sy: cy + y2 * radius * perspective,
            pz: z2,
            accent: p.accent,
          };
        }

        // Lignes fines entre voisins proches (seulement dans l'hémisphère avant)
        const maxDist = isMobile ? 64 : 58;
        ctx.lineWidth = 0.75;
        for (let i = 0; i < count; i++) {
          const a = projected[i];
          if (a.pz < -0.3) continue;
          for (let j = i + 1; j < count; j++) {
            const b = projected[j];
            if (b.pz < -0.3) continue;
            const dx = a.sx - b.sx;
            const dy = a.sy - b.sy;
            const distSq = dx * dx + dy * dy;
            if (distSq < maxDist * maxDist) {
              const depthFade = ((a.pz + b.pz) * 0.5 + 1) * 0.5;
              const distFade = 1 - Math.sqrt(distSq) / maxDist;
              const alpha =
                depthFade * distFade * MOTION_CONFIG.orb.lineAlpha;
              ctx.strokeStyle =
                a.accent || b.accent
                  ? `rgba(${MOTION_CONFIG.orb.accentRgb}, ${alpha * 1.45})`
                  : `rgba(${MOTION_CONFIG.orb.inkRgb}, ${alpha * 0.7})`;
              ctx.beginPath();
              ctx.moveTo(a.sx, a.sy);
              ctx.lineTo(b.sx, b.sy);
              ctx.stroke();
            }
          }
        }

        // Points
        for (let i = 0; i < count; i++) {
          const p = projected[i];
          const depth = (p.pz + 1) * 0.5; // 0 (arrière) → 1 (avant)
          const size = p.accent ? 1.4 + depth * 2.1 : 0.8 + depth * 1.2;
          const alpha = p.accent ? 0.25 + depth * 0.72 : 0.1 + depth * 0.35;
          ctx.fillStyle = p.accent
            ? `rgba(${MOTION_CONFIG.orb.accentRgb}, ${alpha})`
            : `rgba(${MOTION_CONFIG.orb.inkRgb}, ${alpha})`;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none h-full w-full select-none"
    />
  );
}
