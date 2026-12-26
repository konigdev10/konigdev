"use client";

import { useEffect, useState } from "react";
import { Cookie } from "lucide-react";
import { COOKIE_CONSENT_EVENT, COOKIE_CONSENT_KEY } from "@/lib/analytics";

/**
 * Bannière de consentement aux cookies (Accepter / Refuser).
 * - Aucune mesure d'audience n'est envoyée tant que le visiteur n'accepte pas.
 * - Le choix est mémorisé dans `localStorage`.
 */
export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(COOKIE_CONSENT_KEY);
      if (!saved) {
        // Légère attente pour ne pas chevaucher le preloader
        const timer = window.setTimeout(() => setVisible(true), 4200);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const choose = (value: "accepted" | "rejected") => {
    try {
      window.localStorage.setItem(COOKIE_CONSENT_KEY, value);
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(
      new CustomEvent(COOKIE_CONSENT_EVENT, { detail: value })
    );
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      role="dialog"
      aria-label="Gestion des cookies"
      className="animate-toast-in fixed bottom-5 left-1/2 z-[58] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 rounded-2xl border border-ink/15 bg-surface/95 px-4 py-3.5 text-ink shadow-[0_20px_48px_-16px_rgba(14,13,11,0.28)] backdrop-blur-md sm:bottom-6 sm:rounded-full sm:px-5 sm:py-3"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
            <Cookie className="h-4 w-4" aria-hidden="true" />
          </span>
          <p className="text-xs leading-snug text-text-body">
            <strong className="font-semibold text-ink">Cookies :</strong>{" "}
            statistiques anonymes de visite (page, appareil, provenance) pour
            améliorer le portfolio.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:justify-end">
          <button
            type="button"
            onClick={() => choose("rejected")}
            className="inline-flex min-h-[36px] flex-1 items-center justify-center rounded-full border border-ink/20 bg-paper px-4 text-xs font-semibold text-ink transition-colors hover:border-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 sm:flex-none"
          >
            Refuser
          </button>
          <button
            type="button"
            onClick={() => choose("accepted")}
            className="inline-flex min-h-[36px] flex-1 items-center justify-center rounded-full bg-ink px-4 text-xs font-semibold text-white transition-colors hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 sm:flex-none"
          >
            Accepter
          </button>
        </div>
      </div>
    </aside>
  );
}
