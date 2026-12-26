"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Preloader officiel KONIGDEV (emblème SVG animé + tracé + lettres + rideau rouge).
 *
 * - S'exécute une fois à l'ouverture de la page et se démonte totalement du DOM
 *   une fois terminé (zéro coût CPU ensuite).
 * - Émet l'événement `kd:loaded` sur `document` à la fin de la sortie.
 * - Respecte `prefers-reduced-motion: reduce` (durée raccourcie, sans animation).
 * - Restaure proprement `document.documentElement.style.overflow` même si le
 *   composant est démonté prématurément.
 */
export default function Preloader() {
  const loaderRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<"idle" | "covering" | "leaving" | "done">("idle");

  useEffect(() => {
    const loader = loaderRef.current;
    const bar = barRef.current;
    const num = numRef.current;
    if (!loader || !bar || !num) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const MIN = prefersReduced ? 600 : 3500;
    const MAX = 8000;
    const start = performance.now();
    let loaded = document.readyState === "complete";
    let shown = 0;
    let cancelled = false;
    let rafId = 0;
    const timers: number[] = [];

    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    const onLoad = () => {
      loaded = true;
    };
    window.addEventListener("load", onLoad);

    const exit = () => {
      if (cancelled) return;
      setPhase("covering");

      timers.push(
        window.setTimeout(() => {
          if (cancelled) return;
          setPhase("leaving");
          document.documentElement.style.overflow = prevOverflow;
        }, 650)
      );

      timers.push(
        window.setTimeout(() => {
          if (cancelled) return;
          setPhase("done");
          document.dispatchEvent(new CustomEvent("kd:loaded"));
        }, 1450)
      );
    };

    const tick = (now: number) => {
      if (cancelled) return;
      const t = now - start;
      const ready = loaded || t > MAX;
      const target = Math.min(t / MIN, ready ? 1 : 0.9);
      shown += (target - shown) * 0.12;
      if (target === 1 && shown > 0.995) shown = 1;

      bar.style.transform = `scaleX(${shown})`;
      num.textContent = `${Math.round(shown * 100)}%`;

      if (shown < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        timers.push(window.setTimeout(exit, 200));
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("load", onLoad);
      for (const timer of timers) window.clearTimeout(timer);
      document.documentElement.style.overflow = prevOverflow;
    };
  }, []);

  if (phase === "done") return null;

  const stateClass =
    phase === "covering"
      ? "is-covering"
      : phase === "leaving"
      ? "is-covering is-leaving"
      : "";

  return (
    <>
      <div
        id="kd-loader"
        ref={loaderRef}
        role="status"
        aria-label="Chargement de KONIGDEV"
        className={stateClass}
      >
        <div className="kd-stage">
          <svg viewBox="93 140 2001 411" aria-hidden="true">
            <defs>
              <mask
                id="kd-trace"
                maskUnits="userSpaceOnUse"
                x="80"
                y="120"
                width="480"
                height="440"
              >
                <path
                  className="trace"
                  pathLength={1}
                  d="M123.5 524V280L254 170.5H512.5V439.5L395 549"
                />
              </mask>
              <clipPath id="kd-clip">
                <rect x="560" y="200" width="1540" height="312" />
              </clipPath>
            </defs>
            <g className="emblem">
              <path
                className="ink corner"
                d="M164 283L257 208H476V434L397 508V283Z"
              />
              <rect
                className="red square"
                x="150"
                y="295"
                width="233"
                height="236"
              />
              <path
                className="red"
                mask="url(#kd-trace)"
                d="M113 521V275L250 160H523V443L429 531H398L502 436V181H259L134 284V521Z"
              />
            </g>
            <g className="word ink" clipPath="url(#kd-clip)">
              <path
                style={{ ["--i" as string]: 0 }}
                d="M580 213H651V342L717 213H794L721 361L784 502H707L651 377V502H580Z"
              />
              <path
                style={{ ["--i" as string]: 1 }}
                fillRule="evenodd"
                d="M801 268C801 234 825 212 858 212H929C960 212 981 234 981 265V455C981 483 960 504 930 504H849C821 504 801 484 801 456ZM868 280V447Q868 462 883 462H895Q910 462 910 447V280Q910 265 895 265H883Q868 265 868 280Z"
              />
              <path
                style={{ ["--i" as string]: 2 }}
                d="M1005 502V266C1005 233 1030 211 1065 211H1137C1168 211 1190 233 1190 265V502H1118V279Q1118 264 1103 264H1091Q1076 264 1076 279V502Z"
              />
              <path
                style={{ ["--i" as string]: 3 }}
                d="M1217 213H1290V502H1217Z"
              />
              <path
                style={{ ["--i" as string]: 4 }}
                d="M1315 268C1315 234 1340 210 1376 210H1440C1470 210 1493 234 1493 264V307H1424V279Q1424 263 1409 263H1397Q1382 263 1382 279V446Q1382 462 1397 462H1412Q1427 462 1427 446V395H1409V347H1493V455C1493 483 1472 504 1443 504H1362C1333 504 1315 483 1315 455Z"
              />
              <path
                style={{ ["--i" as string]: 5 }}
                fillRule="evenodd"
                d="M1517 213H1646C1676 213 1698 234 1698 264V451C1698 480 1677 502 1650 502H1517ZM1587 265V462H1612Q1626 462 1626 448V279Q1626 265 1612 265Z"
              />
              <path
                style={{ ["--i" as string]: 6 }}
                d="M1721 212H1863V267H1792V331H1856V387H1792V453H1864V502H1721Z"
              />
              <path
                style={{ ["--i" as string]: 7 }}
                d="M1877 213H1942L1973 404L2008 213H2074L2009 502H1933Z"
              />
            </g>
          </svg>
        </div>

        <div className="kd-progress" aria-hidden="true">
          <div className="kd-track">
            <div ref={barRef} className="kd-bar" />
          </div>
          <span ref={numRef} className="kd-num">
            0%
          </span>
        </div>

        <div className="kd-curtain" />
      </div>

      <noscript>
        <style>{`#kd-loader{display:none}`}</style>
      </noscript>
    </>
  );
}
