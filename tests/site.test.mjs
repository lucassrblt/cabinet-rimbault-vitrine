// Lancé après chaque fabrication (npm run build) : le mur, le contenu et les liens, sur le vrai serveur de Next. En cas d'échec, rien n'est mis en ligne.
import assert from 'node:assert';
import { spawn } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import http from 'node:http';
import { after, describe, test } from 'node:test';

const serveurs = [];
async function lance(port, env) {
  const p = spawn('node', ['node_modules/next/dist/bin/next', 'start', '-p', port, '-H', 'localhost'], { env: { ...process.env, MAINTENANCE_MODE: '', MAINTENANCE_BYPASS_TOKEN: '', PUBLIC_API_URL: '', PUBLIC_API_KEY: '', SITE_REFRESH_TOKEN: '', ...env }, stdio: 'ignore' }), base = `http://localhost:${port}`;
  serveurs.push(p);
  for (let i = 0; i < 100; i++) try { await fetch(`${base}/robots.txt`); return (u, o = {}) => fetch(base + u, { redirect: 'manual', signal: AbortSignal.timeout(10000), ...o }); } catch { await new Promise(ok => setTimeout(ok, 200)); }
  throw Error('Le serveur ne démarre pas');
}
after(() => serveurs.forEach(p => p.kill()));
const { annonces: BIENS, ventes: VENTES } = JSON.parse(readFileSync('src/donnees/annonces.json', 'utf8')), FICHES = BIENS.map(b => `/${b.id}`), PHOTO = `/photos/${BIENS[0].ph[0]}-480.webp`;
const JETON = 'jeton-d-essai', pages = ['/', '/biens', '/agence', '/estimer', '/mentions-legales', '/confidentialite', ...FICHES];
const EXEMPLES = ['maison-becon', '3-pieces-mairie', '2-pieces-quais', '3-pieces-flachat', 'studio-quatre-routes', 'location-2-pieces', 'location-studio-meuble'].map(e => `/exemple-${e}`); // les annonces inventées d'avant
const prive = [...pages.slice(0, 8), PHOTO, '/inconnue', '/a/b/c', '/maintenance', '/maintenance/', '/maintenance/autre.jpg', '/maintenance/icone.svg', '/icon.svg/', '/icon.svg/x', '/icon.png', '/favicon.ico/x', '/apple-touch-icon-precomposed.png', '/js/base.js', '/js/bien.js?v=1', '/photos/bien1-800.webp', '/polices/red-hat-display-latin.woff2', '/sitemap.xml', '/index.json', '/_next/data/x/index.json', '/_next/image?url=%2Fphotos%2Fbien1-800.webp&w=640&q=75', '/index.html', '/api/demande', '/api/photo?nom=x', '/mise-a-jour.json', '//biens', '/%62iens', '/BIENS'];
const ICONES = { '/favicon.ico': 'image/x-icon', '/icon.svg': 'image/svg+xml', '/apple-touch-icon.png': 'image/png' }; // les seuls fichiers hors de /maintenance que le mur laisse passer
const muree = t => t.includes('<h1>Site en cours de développement</h1>') && !t.includes(BIENS[0].id);

describe('site', { concurrency: true, timeout: 90000 }, () => {
test('mur fermé pour tout le monde, même sans réglage', async () => {
  const cas = [await lance(4801, {}), await lance(4802, { MAINTENANCE_MODE: 'on', MAINTENANCE_BYPASS_TOKEN: JETON }), await lance(4803, { MAINTENANCE_MODE: 'false' })];
  await Promise.all(cas.map(async va => { for (const u of prive) for (const o of [{}, { method: 'POST' }, { headers: { cookie: 'site-preview=faux' } }, { headers: { cookie: 'site-preview=' } }, { headers: { 'x-middleware-subrequest': 'src/proxy:src/proxy:src/proxy:src/proxy:src/proxy' } }]) {
    const r = await va(u, o), t = await r.text();
    assert(muree(t) || (r.status >= 300 && !t.includes(BIENS[0].id) && !/<main|const calme/.test(t)), `${u} ${JSON.stringify(o)} : ${r.status} ${t.slice(0, 80)}`);
  } }));
  for (const u of ['/?preview=faux', '/?preview=', '/?preview=undefined']) assert(muree(await (await cas[1](u)).text())), assert(muree(await (await cas[0](u)).text()));
  for (const u of ['/', '/biens', '/inconnue']) { const r = await cas[1](u); assert.equal(r.status, 200); assert.match(r.headers.get('x-robots-tag'), /noindex/); }
  assert.match(await (await cas[1]('/robots.txt')).text(), /Disallow: \/\n/);
  for (const f of readdirSync('public/maintenance')) assert.equal((await cas[1](`/maintenance/${f}`)).status, 200, f);
  for (const va of cas) for (const o of [{}, { method: 'POST' }, { method: 'POST', headers: { authorization: 'Bearer ' } }, { method: 'POST', headers: { authorization: 'Bearer undefined' } }]) { const r = await va('/api/actualiser', o); assert.equal(r.status, 401); assert.equal(await r.text(), '{"ok":false}'); }
  const mur = await (await cas[0]('/')).text();
  for (const [u, genre] of Object.entries(ICONES)) {
    assert(mur.includes(`href="${u}?v=`), `${u} : absente de la page du mur`);
    for (const va of cas) for (const v of ['', '?v=2']) { const r = await va(u + v); assert.equal(r.status, 200, u); assert.equal(r.headers.get('content-type'), genre, u); assert.match(r.headers.get('x-robots-tag'), /noindex/); assert(Buffer.from(await r.arrayBuffer()).equals(readFileSync(`public${u}`)), u); }
  }
});

test('avec le jeton : cookie, adresse nettoyée, site complet et jamais indexé', async () => {
  const va = await lance(4804, { MAINTENANCE_MODE: 'on', MAINTENANCE_BYPASS_TOKEN: JETON }), r = await va(`/biens?a=1&preview=${JETON}`), c = r.headers.get('set-cookie');
  assert.equal(r.status, 307); assert(r.headers.get('location').endsWith('/biens?a=1'));
  for (const m of [/HttpOnly/i, /Secure/i, /SameSite=lax/i, /Max-Age=2592000/i]) assert.match(c, m);
  const headers = { cookie: c.split(';')[0] }, vus = new Set(), file = [...pages];
  while (file.length) {
    const u = file.pop(); if (vus.has(u)) continue; vus.add(u);
    const p = await va(u, { headers }); assert.equal(p.status, 200, u); assert.match(p.headers.get('x-robots-tag'), /noindex/);
    const genre = p.headers.get('content-type'); assert(genre, `${u} : fichier sans type`);
    if (!genre.includes('html')) continue;
    const t = await p.text(); assert(!muree(t)); assert.equal(t.split('<h1').length, 2, `${u} : un seul titre principal`); assert.match(t, /<title[^>]*>[^<]{10,}/); assert.doesNotMatch(t, /_next\/static\/[^"]+\.js/);
    const lu = t.replace(/<(style|script)[^>]*>[\s\S]*?<\/\1>/g, ''); assert.doesNotMatch(lu, /undefined|\bnull\b|NaN|exemple-|\(exemple\)|>Exemple<|provisoire/, `${u} : texte vide ou exemple`);
    assert.doesNotMatch(t, /supabase\.co|latitude|longitude|"geo"|cadastr/i, `${u} : donnée interne`);
    for (const [, l, jeu] of t.matchAll(/(?:href|src)="(\/[^"#]*)|srcSet="([^"]+)"/gi)) for (const v of l ? [l] : (jeu || '').split(', ').map(x => x.split(' ')[0])) if (v) file.push(v.replace(/&amp;/g, '&'));
  }
  for (const u of ['/', '/inconnue']) { const t = await (await va(u, { headers })).text(); for (const i of Object.keys(ICONES)) assert(t.includes(`href="${i}?v=`), `${u} : ${i} absente`); }
  for (const u of ['/inconnue', ...EXEMPLES]) assert.equal((await va(u, { headers })).status, 404, u);
  for (const u of FICHES) assert(vus.has(u), u);
});

test('mur ouvert : les vrais biens partout, indexés', async () => {
  const va = await lance(4805, { MAINTENANCE_MODE: 'off' }), r = await va('/');
  assert.equal(r.headers.get('x-robots-tag'), null); assert.match(await r.text(), /rel="canonical" href="https:\/\/cabinet-rimbault\.fr\/"/);
  const accueil = await (await va('/')).text(), liste = await (await va('/biens')).text(), fiche = await (await va(FICHES[0])).text();
  assert(accueil.includes(`Voir nos ${BIENS.length} biens`)); assert.equal(accueil.includes('Nos dernières ventes'), VENTES.length >= 3);
  for (const [i, u] of FICHES.entries()) { assert(liste.includes(`href="${u}"`), u); if (i < 5) assert(accueil.includes(`href="${u}"`), u); }
  assert.doesNotMatch(fiche, /name="robots"/); assert.match(fiche, /"@type":"RealEstateListing"/); assert(fiche.includes(`"price":${BIENS[0].p},`));
  const plan = await (await va('/sitemap.xml')).text(); assert.match(plan, /fr\/biens</); assert.doesNotMatch(plan, /exemple/); for (const u of FICHES) assert(plan.includes(`fr${u}<`), u);
  assert.match(await (await va('/robots.txt')).text(), /Allow: \/\n\nSitemap/);
});
test('« Accueil » : premier lien du menu sur chaque page, marqué sur l’accueil seulement', async () => {
  const va = await lance(4809, { MAINTENANCE_MODE: 'off' });
  for (const u of [...pages, '/inconnue']) {
    const t = await (await va(u)).text(), menu = t.match(/<nav class="menu"[^>]*>(.*?)<\/nav>/s)[1];
    assert(menu.startsWith(u === '/' ? '<a href="/" aria-current="page">Accueil</a>' : '<a href="/">Accueil</a>'), `${u} : ${menu.slice(0, 80)}`);
    assert.equal(menu.split('aria-current').length - 1, ['/', '/biens', '/estimer', '/agence'].includes(u) ? 1 : 0, u);
    assert(t.includes('<b>Le site</b><a href="/">Accueil</a>'), `${u} : absent du pied de page`);
  }
});
test('fiches : toutes les photos du bien sont dans la page, décrites et dans l’ordre', async () => {
  const va = await lance(4808, { MAINTENANCE_MODE: 'off' });
  for (const b of BIENS) {
    const t = await (await va(`/${b.id}`)).text(), vues = [...t.matchAll(/<button[^>]*data-vue="(\d+)"[^>]*>\s*<img([^>]*)>/g)];
    assert.deepEqual(vues.map(v => +v[1]), b.ph.map((_, i) => i), `${b.id} : ${vues.length} photos sur ${b.ph.length}`);
    for (const [i, [, , img]] of vues.entries()) { assert(img.includes(`/photos/${b.ph[i]}-`), `${b.id}, photo ${i + 1}`); assert.match(img, /alt="[^"]{10,}"/); assert.match(img, /width="\d+" height="\d+"/); assert.equal(/loading="lazy"/.test(img), i > 0); }
    assert.equal(t.includes('class="bande"'), b.ph.length > 4, `${b.id} : bande au-delà de quatre photos`);
  }
});
test('formulaires : la demande arrive à l’API, la clé reste au serveur', async () => {
  const recues = []; let code = 201;
  const api = http.createServer((q, r) => { let t = ''; q.on('data', d => { t += d; }).on('end', () => { recues.push({ u: q.url, clef: q.headers['x-api-key'], ...JSON.parse(t) }); r.statusCode = code; r.end('{"success":true}'); }); });
  await new Promise(ok => api.listen(0, '127.0.0.1', ok)); api.unref();
  const va = await lance(4806, { MAINTENANCE_MODE: 'off', PUBLIC_API_URL: `http://127.0.0.1:${api.address().port}`, PUBLIC_API_KEY: 'cle-d-essai' }), mur = await lance(4807, { PUBLIC_API_URL: `http://127.0.0.1:${api.address().port}`, PUBLIC_API_KEY: 'cle-d-essai' });
  const envoie = (corps, h = {}, f = va) => f('/api/demande', { method: 'POST', headers: { 'content-type': 'application/json', ...h }, body: JSON.stringify(corps) }), P = { nom: 'Essai', joindre: 'essai@example.com', website: '' };
  let r = await envoie({ ...P, projet: 'visiter', bien: '00.001', message: 'Samedi', page: '/x' }); assert.equal(r.status, 200); assert.deepEqual(await r.json(), { ok: true });
  assert.equal(recues[0].u, '/api/public/contact'); assert.equal(recues[0].clef, 'cle-d-essai'); assert.equal(recues[0].subject, 'BIEN_SALE'); assert.equal(recues[0].propertyReference, '00.001'); assert.deepEqual(recues[0].contact, { name: 'Essai', email: 'essai@example.com', message: 'Samedi' });
  await envoie({ nom: 'Essai', joindre: '01 02 03 04 05', projet: 'estimation', type: 'commerce', adresse: '1 rue Fausse' }); assert.equal(recues[1].u, '/api/public/evaluation'); assert.equal(recues[1].propertyType, 'LOCAL_COMMERCIAL'); assert.equal(recues[1].phone, '01 02 03 04 05');
  for (const [projet, sujet] of [['bailleur', 'MISE_EN_LOCATION'], ['recherche', 'RECHERCHE'], ['louer', 'BIEN_RENT'], ['', 'OTHER'], ['constructor', 'OTHER']]) { await envoie({ ...P, projet }); assert.equal(recues.at(-1).subject, sujet, projet); }
  const n = recues.length; for (const [c, h] of [[{ ...P, nom: ' ' }], [{ ...P, joindre: '' }], [{ ...P, projet: 'estimation' }], [P, { 'sec-fetch-site': 'cross-site' }], [P, { 'content-type': 'text/plain' }]]) assert.equal((await envoie(c, h)).status, 400);
  assert.equal((await va('/api/demande')).status, 405); assert.doesNotMatch(await (await envoie(P, {}, mur)).text(), /"ok"/); assert.equal(recues.length, n, 'rien ne part');
  code = 500; r = await envoie(P); assert.equal(r.status, 502); assert.doesNotMatch(await r.text(), /cle-d-essai|127\.0/);
});
test('aucun code ne garde un exemple, une clé ou l’adresse de la base', () => {
  const fichiers = d => readdirSync(d, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => `${f.parentPath}/${f.name}`);
  for (const f of [...fichiers('.next/static'), ...fichiers('public/js')]) assert.doesNotMatch(readFileSync(f, 'utf8'), /exemple-(maison|studio|location|\d)|supabase|PUBLIC_API|X-API-Key|SITE_REFRESH/, f);
});
});
