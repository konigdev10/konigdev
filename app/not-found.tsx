import Link from "next/link";
import Image from "next/image";
import { SITE_CONFIG } from "@/lib/constants";

export default function NotFound() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-6 text-center">
      <div className="flex w-full max-w-lg flex-col items-center rounded-2xl border border-outline bg-surface p-8 shadow-card sm:p-12">
        <div className="mb-6 flex items-center justify-center">
          <Image
            src="/Logo%20KONIGDEV%20noir%20et%20rouge.png"
            alt={`Logo ${SITE_CONFIG.brand}`}
            width={2172}
            height={724}
            priority
            className="h-10 w-auto object-contain"
          />
        </div>
        <span className="mb-2 block font-mono text-xs uppercase tracking-widest text-text-muted">
          Erreur 404
        </span>
        <h1 className="mb-4 text-4xl font-extrabold tracking-tight text-text-title sm:text-5xl">
          Page introuvable
        </h1>
        <p className="mb-8 text-sm leading-relaxed text-text-body">
          La page que vous recherchez n&apos;existe pas ou a été déplacée.
        </p>
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-accent px-6 py-3 text-sm font-semibold text-text-title transition-colors hover:bg-accent-dark hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-dark focus-visible:outline-offset-2"
        >
          Retourner à l&apos;accueil
        </Link>
      </div>
    </main>
  );
}
