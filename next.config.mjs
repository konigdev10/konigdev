/**
 * Configuration Next.js — Export statique pur (`./out`) pour Cloudflare Workers.
 *
 * - `output: "export"` : génère le site 100 % statique dans `./out` (aucun serveur
 *   Node ni OpenNext requis, compatible directement avec Wrangler static assets).
 * - `images.unoptimized: true` : sert les images telles quelles.
 * - Les en-têtes de sécurité sont définis dans `public/_headers` (format natif
 *   Cloudflare Workers / Pages).
 */

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  reactStrictMode: true,
  poweredByHeader: false,

  images: {
    unoptimized: true,
  },
};

export default nextConfig;
