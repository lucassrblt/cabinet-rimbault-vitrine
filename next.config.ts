import type { NextConfig } from 'next';

const unAn = [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }];
const config: NextConfig = {
  poweredByHeader: false,
  // Une photo ajoutée depuis la fabrication n'est pas dans public/ : elle est réduite à la première demande
  async rewrites() { return [{ source: '/photos/biens/:nom', destination: '/api/photo?nom=:nom' }]; },
  async headers() {
    return [
      { source: '/:path*', headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }, { key: 'X-Frame-Options', value: 'SAMEORIGIN' }] },
      // Scripts appelés avec leur empreinte ; une photo remplacée change de nom
      ...['/js/:path*', '/photos/:path*', '/polices/:path*'].map(source => ({ source, headers: unAn })),
    ];
  },
};
export default config;
