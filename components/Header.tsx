"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SITE_CONFIG } from "@/lib/constants";

const NAV_LINKS = [
  { href: "#services", label: "Services" },
  { href: "#realisations", label: "Réalisations" },
  { href: "#a-propos", label: "À propos" },
  { href: "#contact", label: "Contact" },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((link) =>
      document.querySelector(link.href)
    ).filter((el): el is Element => el !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: "-38% 0px -48% 0px", threshold: 0 }
    );

    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Libellé contextuel du bouton droit selon la section active
  const contextualCta =
    activeId === "#a-propos" || activeId === "#contact"
      ? { label: "Discutons", href: SITE_CONFIG.whatsapp.url, external: true }
      : activeId === "#services"
      ? { label: "Voir les projets", href: "#realisations", external: false }
      : { label: "Démarrer", href: "#services", external: false };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 w-full border-b transition-[background-color,border-color,backdrop-filter] duration-500 ${
        scrolled
          ? "border-ink/10 bg-[var(--nav-glass)] backdrop-blur-md"
          : "border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Gauche : marque */}
        <Link
          href="#accueil"
          aria-label={`${SITE_CONFIG.brand} — Accueil`}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
        >
          <Image
            src="/logo.png"
            alt=""
            width={32}
            height={32}
            priority
            className="h-8 w-8 shrink-0 object-contain transition-transform duration-300 hover:rotate-[-6deg] hover:scale-105"
          />
          <span className="font-display text-base font-bold tracking-tight text-ink">
            {SITE_CONFIG.brand}
          </span>
        </Link>

        {/* Centre : pilule flottante avec point orange scroll-spy */}
        <nav
          aria-label="Navigation principale"
          className="hidden items-center gap-1 rounded-full border border-ink/10 bg-surface/85 p-1 shadow-[0_8px_24px_-14px_rgba(14,13,11,0.18)] backdrop-blur-md md:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? "true" : undefined}
                className={`relative inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 ${
                  isActive
                    ? "bg-ink text-white"
                    : "text-text-body hover:text-ink"
                }`}
              >
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-accent"
                  />
                ) : null}
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Droite : CTA contextuel qui apparaît au scroll */}
        <div
          className={`flex shrink-0 items-center transition-all duration-300 ${
            scrolled
              ? "translate-y-0 opacity-100"
              : "pointer-events-none -translate-y-1 opacity-0 md:opacity-0"
          }`}
        >
          <a
            href={contextualCta.href}
            {...(contextualCta.external
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-accent px-4 py-1.5 text-xs font-semibold text-white shadow-btn-submit transition-transform duration-200 hover:scale-[1.03] hover:bg-accent-dark active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-2"
          >
            {contextualCta.label}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Navigation compacte mobile sous le header */}
      <nav
        aria-label="Navigation mobile"
        className="flex items-center justify-center gap-1 overflow-x-auto border-t border-ink/5 px-3 py-1.5 md:hidden"
      >
        {NAV_LINKS.map((link) => {
          const isActive = activeId === link.href;
          return (
            <a
              key={link.href}
              href={link.href}
              aria-current={isActive ? "true" : undefined}
              className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors ${
                isActive ? "bg-ink text-white" : "text-text-body"
              }`}
            >
              {isActive ? (
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-accent"
                />
              ) : null}
              {link.label}
            </a>
          );
        })}
      </nav>
    </header>
  );
}
