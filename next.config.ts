import type { NextConfig } from 'next';

// Export 100 % statique (dossier out/) : déployable tel quel sur Cloudflare Pages, Vercel ou Render.
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
