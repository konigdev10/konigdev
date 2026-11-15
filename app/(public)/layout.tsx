import SmoothScroll from "@/components/SmoothScroll";
import PreloaderProvider from "@/components/PreloaderProvider";
import TransitionProvider from "@/components/transition/TransitionProvider";
import ScrollProgress from "@/components/ScrollProgress";
import CustomCursor from "@/components/CustomCursor";

/**
 * Habillage du site public : rideau d'intro, transitions entre pages,
 * défilement doux, progression de lecture, curseur personnalisé.
 *
 * Ces composants écrivent dans le DOM global (overflow: hidden, position:
 * fixed sur le body, portails à z-index maximal). Ils sont volontairement ici
 * et non dans la racine : /admin doit rester un document ordinaire, où un
 * champ de formulaire n'est jamais masqué ni verrouillé par une animation.
 */
export default function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <PreloaderProvider>
      <TransitionProvider>
        <SmoothScroll />
        <ScrollProgress />
        {children}
        <CustomCursor />
      </TransitionProvider>
    </PreloaderProvider>
  );
}
