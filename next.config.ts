import type { NextConfig } from 'next';

// Trace dans les logs de build : permet de vérifier que Cloudflare fournit bien la branche (aperçu ou production).
if (process.env.CF_PAGES) {
  console.log(`[portfolio] Cloudflare Pages — branche « ${process.env.CF_PAGES_BRANCH ?? '(absente)'} », PORTFOLIO_APERCU=${process.env.PORTFOLIO_APERCU ?? '(absente)'}`);
}

// Export 100 % statique (dossier out/) : déployable tel quel sur Cloudflare Pages, Vercel ou Render.
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
