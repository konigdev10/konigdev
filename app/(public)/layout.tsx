import type { ReactNode } from "react";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import ScrollProgress from "@/components/ScrollProgress";
import CustomCursor from "@/components/CustomCursor";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import Preloader from "@/components/Preloader";
import CookieBanner from "@/components/CookieBanner";
import VisitTracker from "@/components/VisitTracker";

/**
 * Habillage du site public :
 * - Preloader : animation d'entrée officielle KONIGDEV (emblème SVG + rideau rouge)
 * - SmoothScrollProvider : Lenis synchronisé avec GSAP ScrollTrigger
 * - ScrollProgress : fine barre de progression rouge signal en haut de page
 * - CustomCursor : curseur contextuel léger (desktop pointeur fin uniquement)
 * - film-grain : texture papier éditoriale ultra-discrète (pointer-events: none)
 * - FloatingWhatsApp : bouton d'action rapide persistant
 * - CookieBanner & VisitTracker : consentement cookies + stats anonymes
 */
export default function PublicLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <SmoothScrollProvider>
      <Preloader />
      <div className="film-grain" aria-hidden="true" />
      <ScrollProgress />
      <CustomCursor />
      {children}
      <FloatingWhatsApp />
      <CookieBanner />
      <VisitTracker />
    </SmoothScrollProvider>
  );
}
