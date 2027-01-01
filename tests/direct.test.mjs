// Le site en ligne suit l'API sans nouvelle fabrication. Fausse API locale et faux biens : aucune donnée réelle ici, le dépôt est public.
// Le serveur tourne sur une copie de .next : Next y écrit les pages refaites, et la fabrication à mettre en ligne ne doit pas contenir ces essais.
import assert from 'node:assert';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import sharp from 'sharp';

const CLEF = 'cle-d-essai', MUR = 'jeton-du-mur', PORT = 4810;
const bien = (n, o = {}) => ({
  reference: `99.${n}`, transactionType: 'VENTE', propertyType: 'APPARTEMENT', status: 'DISPONIBLE', isPublished: true, createdAt: `2026-01-${n}T00:00:00Z`, updatedAt: String(Math.random()),
  siteName: `Le faux bien ${n}`, sitePresentation: `Présentation ${n}.`, finance: { price: 100000 + n * 1000, honorairesType: 'vendeur' }, location: {}, characteristics: { surface: 40, rooms: 2 }, amenities: {}, energy: {}, copro: {},
  images: [1, 2].map(i => ({ url: `https://stockage.invalid/${n}-${i}.jpg`, order: i, width: 1000, height: 1500 })), ...o,
});
const url = n => `/appartement-2-pieces-99${n}`;
let biens = [11, 12, 13, 14, 15, 16].map(n => bien(n)), etat = 'bon'; const lectures = [], journal = [];
const api = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'); lectures.push(q.url);
  if (etat === 'panne') { r.statusCode = 500; return r.end('{}'); } if (q.headers['x-api-key'] !== CLEF) { r.statusCode = 401; return r.end('{}'); }
  const data = etat === 'vide' ? [] : biens.filter(b => b.isPublished && u.searchParams.getAll('status').includes(b.status));
  r.end(JSON.stringify({ full: true, total: data.length, data }));
});
await new Promise(ok => api.listen(0, '127.0.0.1', ok));

const copie = fs.mkdtempSync(path.join(os.tmpdir(), 'direct-'));
for (const f of ['node_modules', 'public', 'src', 'package.json', 'next.config.ts']) fs.symlinkSync(path.resolve(f), path.join(copie, f));
fs.cpSync('.next', path.join(copie, '.next'), { recursive: true, filter: f => !/^\.next\/(cache|dev)(\/|$)/.test(f) });
// Une photo debout, prise au téléphone : 1000 x 1500 une fois redressée, avec sa position
const jpeg = await sharp({ create: { width: 1500, height: 1000, channels: 3, background: '#a33' } }).withMetadata({ orientation: 6 }).withExifMerge({ IFD3: { GPSLatitude: '48/1 0/1 0/1' } }).jpeg().toBuffer();
assert((await sharp(jpeg).metadata()).exif);
fs.writeFileSync(path.join(copie, 'reseau.mjs'), `// L'horloge du serveur avance à la demande : une minute passe sans attendre
let avance = 0; process.on('message', ms => { avance += ms; process.send('ok'); }); process.channel.unref(); for (const o of [Date, performance]) { const vrai = o.now.bind(o); o.now = () => vrai() + avance; }
const vrai = fetch, photo = Buffer.from('${jpeg.toString('base64')}', 'base64'); globalThis.fetch = (u, o) => !String(u).startsWith('https://stockage.invalid/') ? vrai(u, o) : Promise.resolve(String(u).includes('quota') ? new Response('', { status: 429 }) : String(u).includes('absente') ? new Response('', { status: 404 }) : String(u).includes('abimee') ? new Response('pas une image') : new Response(o?.headers?.Range ? photo.subarray(0, 262144) : photo, { status: o?.headers?.Range ? 206 : 200 }));`);
const serveur = spawn('node', ['--import', path.join(copie, 'reseau.mjs'), path.resolve('node_modules/next/dist/bin/next'), 'start', copie, '-p', PORT, '-H', 'localhost'], { env: { ...process.env, ANNONCES_FICHIER: '', MAINTENANCE_MODE: 'on', MAINTENANCE_BYPASS_TOKEN: MUR, PUBLIC_API_URL: `http://127.0.0.1:${api.address().port}`, PUBLIC_API_KEY: CLEF }, stdio: ['ignore', 'pipe', 'pipe', 'ipc'] });
for (const flux of [serveur.stdout, serveur.stderr]) flux.on('data', d => journal.push(String(d)));
after(() => { serveur.kill(); api.close(); fs.rmSync(copie, { recursive: true, force: true }); });

const vus = [];
const va = async u => { const r = await fetch(`http://localhost:${PORT}${u}`, { headers: { cookie: `site-preview=${MUR}` }, redirect: 'manual' }), t = await r.text(); vus.push(t, JSON.stringify([...r.headers])); return { statut: r.status, t, r }; };
const avance = s => new Promise(ok => { serveur.once('message', ok); serveur.send(s * 1000); });
// Une minute après un enregistrement : chaque page visitée se refait derrière cette visite. On attend qu'elle ait fini.
const passe = async (...pages) => { await avance(61); await Promise.all(pages.map(async u => { for (let i = 0; i < 100; i++) { if ((await va(u)).r.headers.get('x-nextjs-cache') !== 'STALE') return; await new Promise(ok => setTimeout(ok, 50)); } throw Error(`${u} n'est pas refaite`); })); };
const change = (n, o) => { biens = biens.map(b => b.reference === `99.${n}` ? { ...b, ...o } : b); };
const ordre = (t, motif) => [...new Set([...t.matchAll(motif)].map(m => m[1]))];

test('le site suit l’API sans nouvelle fabrication', { timeout: 120000 }, async t => {
  for (let i = 0; i < 100; i++) try { await fetch(`http://localhost:${PORT}/robots.txt`); break; } catch { await new Promise(ok => setTimeout(ok, 200)); }

  await t.test('mur fermé ; une seule lecture pour toutes les pages', async () => {
    await passe('/', '/biens', url(11)); assert.equal(lectures.length, 1); assert.match(await (await fetch(`http://localhost:${PORT}${url(11)}`)).text(), /Site en cours de développement/);
    const accueil = (await va('/')).t; assert.match(accueil, /Voir nos 6 biens/); assert.deepEqual(ordre(accueil, /href="\/appartement-2-pieces-99(\d+)"/g), ['16', '15', '14', '13', '12']);
  });
  await t.test('avant une minute, rien ne bouge ; après, une visite refait la page', async () => {
    await passe(url(16)); change(16, { sitePresentation: 'Écrit à l’instant.' });
    await avance(50); assert.doesNotMatch((await va(url(16))).t, /Écrit à l’instant/); assert.equal((await va(url(16))).r.headers.get('x-nextjs-cache'), 'HIT');
    await avance(11); assert.doesNotMatch((await va(url(16))).t, /Écrit à l’instant/, 'la visite qui déclenche voit encore l’ancienne'); await passe(url(16)); assert.match((await va(url(16))).t, /Écrit à l’instant/);
  });
  await t.test('texte, prix, ordre des photos, places à l’accueil', async () => {
    const photos = async () => ordre((await va(url(11))).t, /data-vue="\d+"[^>]*><img src="\/photos\/(biens\/[\w-]+?)-\d+\.webp"/g), avant = await photos(); assert.equal(avant.length, 2);
    change(11, { homeOrder: 1, sitePresentation: 'Un texte tout neuf.', finance: { price: 654321, honorairesType: 'vendeur' }, images: [{ url: 'https://stockage.invalid/11-1.jpg', order: 2 }, { url: 'https://stockage.invalid/11-2.jpg', order: 1, isMain: true }] });
    await passe('/', '/biens', url(11));
    const { t: fiche } = await va(url(11)); assert.match(fiche, /Un texte tout neuf\./); assert.match(fiche, /654\u00a0321/); assert.deepEqual(await photos(), avant.toReversed());
    assert.match((await va('/biens')).t, /654\u00a0321/); assert.equal(ordre((await va('/')).t, /href="\/appartement-2-pieces-99(\d+)"/g)[0], '11');
  });
  await t.test('bien ajouté : sa page, ses photos réduites et sans position', async () => {
    assert.equal((await va(url(20))).statut, 404);
    biens.push(bien(20, { images: ['20-1', 'absente', 'abimee'].map((n, order) => ({ url: `https://stockage.invalid/${n}.jpg`, order })) })); await passe(url(20));
    const { statut, t: fiche } = await va(url(20)); assert.equal(statut, 200); assert.equal(fiche.split('data-vue=').length, 2, 'une photo introuvable ou abîmée est passée'); assert.match((await va('/sitemap.xml')).t, /-9920</);
    const jeu = fiche.match(/srcSet="([^"]*9920[^"]*)"/i)[1].split(', ').map(x => x.split(' ')); assert.deepEqual(jeu.map(x => x[1]), ['480w', '800w', '1000w']); assert.match(fiche, /width="1000" height="1500"/);
    for (const [u, l] of jeu) {
      const r = await fetch(`http://localhost:${PORT}${u}`, { headers: { cookie: `site-preview=${MUR}` } }), image = await sharp(Buffer.from(await r.arrayBuffer())).metadata();
      assert.equal(r.status, 200); assert.equal(r.headers.get('content-type'), 'image/webp'); assert.equal(r.headers.get('cache-control'), 'public, max-age=31536000, immutable'); assert.match(r.headers.get('netlify-cdn-cache-control'), /durable/); assert.equal(r.headers.get('netlify-vary'), 'query=nom');
      assert.deepEqual([image.format, image.width, image.height, image.exif, image.orientation], ['webp', parseInt(l), Math.round(parseInt(l) * 1.5), undefined, undefined]);
    }
    for (const u of [jeu[0][0].replace('-480.', '-481.'), jeu[0][0].replace(/-\w{10}-1000/, '-0123456789-1000'), '/photos/biens/x.webp', '/photos/biens/..%2f..%2fpackage.json']) { const { statut, r } = await va(u); assert.equal(statut, 404, u); assert.doesNotMatch(r.headers.get('cache-control') || '', /immutable/, u); }
  });
  await t.test('photo servie par un serveur qui n’a pas encore vu la nouvelle annonce', async () => {
    const nom = u => ordre(u, /(\/photos\/biens\/[\w-]*9921[\w-]*-480\.webp)/g)[0]; await avance(3); // une lecture récente, faite avant l'ajout
    biens.push(bien(21)); const e = (await import('../scripts/lire.mjs')).nomPhoto('appartement-2-pieces-9921', 'https://stockage.invalid/21-1.jpg', { l: 1000, h: 1500 });
    assert.equal((await va(`/photos/${e}-480.webp`)).statut, 200); assert.equal(nom((await va(url(21))).t), `/photos/${e}-480.webp`);
    biens = biens.filter(b => b.reference !== '99.21'); await passe(url(21)); assert.equal((await va(url(21))).statut, 404);
  });
  await t.test('stockage qui refuse un moment, deux biens à la même adresse', async () => {
    await passe(url(11)); const avant = biens, photo = (await va(url(11))).t; change(11, { images: [{ url: 'https://stockage.invalid/quota.jpg', order: 1 }] }); await passe(url(11)); assert.equal((await va(url(11))).t, photo, 'la page reste');
    biens = [...avant, bien(11, { reference: '991.1', siteName: 'Le doublon' })]; await passe('/biens'); assert.doesNotMatch((await va('/biens')).t, /Le doublon/); biens = avant;
  });
  await t.test('vendu, renommé, supprimé : les anciennes pages répondent 404', async () => {
    assert.doesNotMatch((await va('/')).t, /Nos dernières ventes/);
    for (const n of [12, 13, 14]) change(n, { status: 'VENDU', soldAt: `2026-0${n - 10}-10T00:00:00Z` }); const ancien = biens.find(b => b.reference === '99.20'); biens = biens.filter(b => b !== ancien);
    for (const n of [15]) change(n, { characteristics: { surface: 40, rooms: 3 } });
    await passe('/', ...[12, 13, 14, 15, 20].map(url));
    for (const n of [12, 13, 14, 15, 20]) assert.equal((await va(url(n))).statut, 404, String(n)); assert.equal((await va('/appartement-3-pieces-9915')).statut, 200);
    const accueil = (await va('/')).t; assert.match(accueil, /Nos dernières ventes/); assert(accueil.indexOf('avril 2026') < accueil.indexOf('février 2026')); assert.match(accueil, /Voir nos 3 biens/); assert.doesNotMatch((await va('/sitemap.xml')).t, /-9912<|-9920</);
  });
  await t.test('API en panne ou vide : les dernières annonces restent', async () => {
    const pages = ['/', '/biens', url(16), '/sitemap.xml']; await passe(...pages); const avant = await Promise.all(pages.map(async u => (await va(u)).t));
    for (const e of ['panne', 'vide']) {
      etat = e; change(16, { finance: { price: 1, honorairesType: 'vendeur' } }); await passe(...pages);
      for (const [i, u] of pages.entries()) { const { statut, t } = await va(u); assert.equal(statut, 200, u); assert(t === avant[i], `${e}, ${u} : la page a changé`); }
      assert.equal((await va('/inconnue')).statut, 404); const jamais = await va('/maison-4-pieces-77777'); assert.equal(jamais.statut, 500); assert.match(jamais.t, /momentanément indisponible/); assert.doesNotMatch(jamais.t, /_next\/static\/[^"]+\.js/);
    }
    etat = 'bon'; await passe(url(16)); assert.notEqual((await va(url(16))).t, avant[2]);
  });
  await t.test('ni clé, ni adresse d’origine ; aucune vue ajoutée', () => {
    const tout = vus.join('\n') + journal.join('\n'); for (const mot of [CLEF, 'stockage.invalid']) assert(!tout.includes(mot), mot);
    assert(lectures.length > 0 && lectures.every(u => u.startsWith('/api/public/properties?full=true')), 'ouvrir une fiche ajouterait une vue');
  });
});
