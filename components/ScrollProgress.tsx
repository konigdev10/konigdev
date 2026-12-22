"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { MOTION_CONFIG } from "@/lib/motion-config";

/**
 * Barre de progression ultra-fine en haut du viewport (2 px).
 * Animée uniquement via `transform: scaleX(...)` sur GPU (60 fps, zéro reflow).
 */
export default function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const bar = barRef.current;
    if (!bar) return;

    const setScaleX = gsap.quickSetter(bar, "scaleX");

    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;
      setScaleX(progress);
      setVisible(scrollTop > 24);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  if (!MOTION_CONFIG.lenis.enabled && !visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 right-0 top-0 z-[70] h-[2px] w-full bg-transparent"
    >
      <div
        ref={barRef}
        className={`h-full w-full origin-left bg-accent transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
