"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import SocialLinks from "@/components/SocialLinks";
import Reveal from "@/components/Reveal";
import MagneticButton from "@/components/MagneticButton";
import { SITE_CONFIG } from "@/lib/constants";

const WHATSAPP_ICON_PATH =
  "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.297-.495.097-.198.05-.372-.025-.521-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479c0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";

export default function Contact() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${SITE_CONFIG.email}`;
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative w-full bg-paper"
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 pb-28 pt-16 sm:px-6 sm:pb-32 sm:pt-24 lg:px-8">
        <Reveal>
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-accent-dark">
              Contact
            </p>
            <h2
              id="contact-title"
              className="mt-3 font-display text-[clamp(2.2rem,4.2vw,3.5rem)] font-bold leading-[1.02] tracking-[-0.03em] text-ink"
            >
              Discutons de votre{" "}
              <span className="font-serif font-normal italic text-accent-dark">
                projet
              </span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-text-body sm:text-lg">
              Une question ou un projet en tête&nbsp;? Écrivez-moi directement —
              réponse sous 24h.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <MagneticButton>
              <a
                href={SITE_CONFIG.whatsapp.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Discuter sur WhatsApp avec ${SITE_CONFIG.brand} (nouvel onglet)`}
                className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white shadow-btn-submit transition-[background-color,transform] duration-200 hover:bg-accent-dark active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-2"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  focusable="false"
                  className="h-5 w-5 shrink-0"
                >
                  <path d={WHATSAPP_ICON_PATH} />
                </svg>
                Discuter sur WhatsApp
              </a>
            </MagneticButton>

            <MagneticButton strength={0.2}>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label={`Copier l'adresse email ${SITE_CONFIG.email}`}
                className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-full border border-ink/15 bg-surface px-6 py-3 text-sm font-semibold text-ink transition-[background-color,border-color,transform] duration-200 hover:border-accent hover:bg-surface-elevated active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-whatsapp" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4 text-accent-dark" aria-hidden="true" />
                )}
                <span className="break-all">
                  {copied ? "Email copié !" : SITE_CONFIG.email}
                </span>
              </button>
            </MagneticButton>
          </div>
        </Reveal>

        <Reveal delay={0.16} className="mt-10">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">
            Retrouvez-moi aussi sur
          </p>
          <SocialLinks variant="labelled" />
        </Reveal>
      </div>

      {/* Toast confirmation copie d'email */}
      {copied ? (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-in fixed bottom-8 left-1/2 z-[90] -translate-x-1/2 rounded-full bg-ink px-5 py-2.5 font-mono text-xs font-semibold text-white shadow-card"
        >
          Adresse copiée : {SITE_CONFIG.email}
        </div>
      ) : null}
    </section>
  );
}
