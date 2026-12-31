import { type NextRequest, NextResponse } from 'next/server';

// Le mur « Site en cours de développement ». Fermé, il couvre toutes les adresses : pages, scripts, photos, fichiers de Next.
//   MAINTENANCE_MODE=off   ouvre le site. Toute autre valeur, ou aucune : mur fermé.
//   ?preview=<jeton>       pose un cookie de 30 jours et montre le site (MAINTENANCE_BYPASS_TOKEN). Sans jeton réglé, personne n'entre.
// Pas de `matcher` : sans lui, Next appelle ce fichier pour chaque requête, y compris public/ et _next/.
const COOKIE = 'site-preview';
const PASSENT = new Set([...['host-grotesk.woff2', 'newsreader.woff2', 'devanture.jpg'].map(f => `/maintenance/${f}`), '/favicon.ico', '/icon.svg', '/apple-touch-icon.png', '/api/actualiser']); // fichiers de la page de maintenance, icône du site, et l'adresse que l'admin appelle (protégée par son propre jeton)
const texte = (corps: string) => new NextResponse(corps, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone(), { pathname } = url, ouvert = process.env.MAINTENANCE_MODE === 'off', jeton = process.env.MAINTENANCE_BYPASS_TOKEN;
  if (pathname === '/robots.txt') return texte(ouvert ? 'User-agent: *\nAllow: /\n\nSitemap: https://cabinet-rimbault.fr/sitemap.xml\n' : 'User-agent: *\nDisallow: /\n');
  if (ouvert) return NextResponse.next();
  if (PASSENT.has(pathname)) return NextResponse.next({ headers: { 'X-Robots-Tag': 'noindex, nofollow' } });

  if (jeton && url.searchParams.get('preview') === jeton) {
    url.searchParams.delete('preview');
    const res = NextResponse.redirect(url);
    res.cookies.set(COOKIE, jeton, { httpOnly: true, secure: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 30, path: '/' });
    res.headers.set('Cache-Control', 'no-store');
    res.headers.set('Referrer-Policy', 'no-referrer');
    return res;
  }
  const entre = !!jeton && request.cookies.get(COOKIE)?.value === jeton;
  url.pathname = '/maintenance';
  url.search = '';
  const res = entre ? NextResponse.next() : NextResponse.rewrite(url);
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  if (!entre) res.headers.set('Cache-Control', 'no-store');
  return res;
}
