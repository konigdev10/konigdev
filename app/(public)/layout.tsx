import type { ReactNode } from "react";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import ScrollProgress from "@/components/ScrollProgress";
import CustomCursor from "@/components/CustomCursor";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";

/**
 * Habillage du site public :
 * - SmoothScrollProvider : Lenis synchronisé avec GSAP ScrollTrigger
 * - ScrollProgress : fine barre de progression orange signal en haut de page
 * - CustomCursor : curseur contextuel léger (desktop pointeur fin uniquement)
 * - film-grain : texture papier éditoriale ultra-discrète (pointer-events: none)
 * - FloatingWhatsApp : bouton d'action rapide persistant
 */
export default function PublicLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <SmoothScrollProvider>
      <div className="film-grain" aria-hidden="true" />
      <ScrollProgress />
      <CustomCursor />
      {children}
      <FloatingWhatsApp />
    </SmoothScrollProvider>
  );
}
