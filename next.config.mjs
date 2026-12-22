/**
 * Configuration Next.js.
 *
 * Choix de sécurité pilotés depuis ce fichier :
 *  - images.unoptimized : true
 *    Neutralise la surface d'attaque de l'API d'optimisation d'images
 *    (/_next/image), visée par deux RCE critiques (AVIF et SVG). Les visuels
 *    sont servis tels quels.
 *  - Aucune règle `rewrites` : l'advisory de SSRF par hostname de destination
 *    attacker-controlled ne s'applique qu'aux rewrites. Ne jamais en ajouter
 *    sans réévaluer ce point.
 */

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  images: {
    unoptimized: true,
  },

  async headers() {
    return [
      {
        // En-têtes fixes sur toutes les routes.
        source: "/:path*",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value:
              "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
