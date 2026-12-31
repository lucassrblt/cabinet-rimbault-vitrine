// La traduction d'un bien et la lecture de l'API, sur une fausse API locale : aucun vrai bien ici, le dépôt est public.
import assert from 'node:assert';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import sharp from 'sharp';
import { adressePossible, quartier, texteAgence, traduire, vente } from '../scripts/traduire.mjs';

const MODELE = {
  reference: '00.001', transactionType: 'VENTE', propertyType: 'APPARTEMENT', status: 'DISPONIBLE', isPublished: true, publishedAt: '2026-01-01T00:00:00Z', updatedAt: '1',
  description: '2 PIÈCES + 1 CAVE- QUARTIER DES IMPRESSIONNISTES- Rue Inventée / Rue Fausse- Proche métro "Essai" et parcs- Dans résidence, TRES BEAU 2 pièces de 40,50m² ! Chauffage collectif. Le syndicat fait l\'objet d\'une procédure : impayés de charges. ',
  finance: { price: 200000, honoraires: 10000, honorairesPct: 5.26, honorairesType: 'acquereur' }, location: { neighborhood: null },
  characteristics: { surface: 40.5, rooms: 2, bedrooms: 1, floor: 2, totalFloors: 4, yearBuilt: 1970 }, amenities: { hasCellar: true, hasElevator: true },
  energy: { energyClass: 'D', energyValue: 200, gesClass: 'B', gesValue: 8, annualEnergyCostMin: 700, annualEnergyCostMax: 900, dateReferenceEnergie: '2023-12-31T00:00:00' },
  copro: { isInCopro: true, coprLots: 10, coprCharges: 1200, coprProcedure: true }, images: [{ url: 'https://exemple.invalid/b.jpg', order: 1 }, { url: 'https://exemple.invalid/a.jpg', order: 2, isMain: true }],
};
const avec = (o = {}) => ({ ...MODELE, ...Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v && typeof v === 'object' && !Array.isArray(v) ? { ...MODELE[k], ...v } : v])) });

test('un bien sans les champs du site : tout est calculé ou masqué', () => {
  const { bien: b, refus, manques, photos } = traduire(MODELE);
  assert.equal(refus, ''); assert.equal(b.id, 'appartement-2-pieces-00001'); assert.equal(b.surnom, undefined); assert.equal(b.ref, '00.001'); assert.equal(b.q, 'Quartier des Impressionnistes'); assert.equal(b.net, 190000); assert.equal(b.an, 2023);
  assert.equal(b.t, 'Dans résidence, très beau 2 pièces de 40,50\u00a0m².'); assert.equal(b.lieu, 'Proche métro Essai et parcs.'); assert.doesNotMatch(JSON.stringify(b), /Inventée|Fausse|undefined/);
  assert.deepEqual(b.f, ['2e étage avec ascenseur', '1 chambre']); assert.deepEqual(b.c.find(x => x[0] === 'Procédure en cours')[1], 'Impayés de charges');
  assert.match(photos[0].url, /a\.jpg/); assert(manques.includes('nom du bien'));
  const vide = traduire({ reference: '1', transactionType: 'VENTE', propertyType: 'APPARTEMENT', finance: { price: 1 }, characteristics: { surface: 20 }, images: MODELE.images }).bien;
  assert.doesNotMatch(JSON.stringify(vide), /undefined|NaN/); assert.equal(vide.q, ''); assert.match(vide.honoraires, /à compléter/);
});
test('les champs du site passent avant les textes calculés', () => {
  const { bien: b, ordre } = traduire(avec({ siteName: 'Le nom', sitePresentation: 'Le texte.', locationHint: 'Près du métro', highlights: ['Un'], homeOrder: 1, status: 'SOUS_COMPROMIS', characteristics: { roomsLabel: '2/3 pièces', surfaceCarrez: 40.1 } }));
  assert.deepEqual([b.surnom, b.t, b.pres, b.f[0], ordre, b.offre, b.pieces, b.l[0][0]], ['Le nom', 'Le texte.', 'Près du métro', 'Un', 1, 'Sous compromis', '2/3 pièces', 'Surface loi Carrez']);
});
test('honoraires, énergie, locations, boutique, refus, ventes', () => {
  assert.match(traduire(avec({ finance: { honoraires: null } })).bien.honoraires, /montant à compléter/); assert.equal(traduire(avec({ finance: { honorairesType: 'vendeur' } })).bien.net, undefined);
  assert.equal(traduire(avec({ energy: { dateReferenceEnergie: '2026-11-17T00:00:00Z' } })).bien.an, undefined);
  const loc = o => traduire(avec({ transactionType: 'LOCATION', finance: { price: 1000, charges: 90, depot: 1000, ...o } }));
  assert.equal(loc().bien.p, 1090); assert.equal(loc({ chargesIncluses: true }).bien.p, 1000); assert.match(loc({ depot: null }).refus, /dépôt/); assert.match(loc({ chargesType: 'FORFAIT' }).refus, /forfait/);
  const b = traduire(avec({ propertyType: 'LOCAL_COMMERCIAL', energy: { energyClass: 'VIERGE' }, finance: { currentRent: 1500 } })).bien; assert.equal(b.type, 'Boutique'); assert.equal(b.e[0], ''); assert.equal(b.c[0][0], 'Loyer du locataire');
  assert.match(traduire(avec({ transactionType: 'VIAGER' })).refus, /transaction/); assert.match(traduire(avec({ images: [] })).refus, /photo/); assert.match(traduire(avec({ finance: { price: null } })).refus, /prix/);
  assert.equal(vente(MODELE), null); assert.deepEqual(vente(avec({ soldAt: '2026-05-31T23:00:00Z' })), ['Quartier des Impressionnistes', 'Appartement 2 pièces, 41\u00a0m²', 'mai 2026']);
  assert.equal(quartier('Gabriel-Péri'), 'Quartier Gabriel Péri'); assert.equal(quartier(null), ''); assert.equal(texteAgence(null).t, '');
});

test('balcon et terrasse : oui ou non ; annexes : cave et stationnement', () => {
  const l = o => Object.fromEntries(traduire(avec(o)).bien.l);
  assert.deepEqual([l().Balcon, l().Terrasse, l().Annexe, l().Extérieur], ['Non', 'Non', 'Cave', undefined]);
  const x = l({ amenities: { hasBalcony: true, hasRoofTerrace: true, hasGarden: true, hasParking: true } }); assert.deepEqual([x.Balcon, x.Terrasse, x.Extérieur, x.Annexes], ['Oui', 'Oui', 'Jardin', 'Parking et cave']);
  assert.equal(l({ propertyType: 'LOCAL_COMMERCIAL' }).Balcon, undefined);
});

test('adresses : les robots sont écartés sans interroger l’API', () => {
  for (const o of [{}, { characteristics: { rooms: 1 } }, { propertyType: 'LOCAL_COMMERCIAL' }, { propertyType: 'PROPRIETE' }, { propertyType: 'INCONNU' }]) assert(adressePossible(traduire(avec(o)).bien.id));
  for (const u of ['inconnue', 'wp-login.php', 'exemple-maison-becon', 'appartements', '', '../maison-1']) assert(!adressePossible(u), u);
});

const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'annonces-')), sortie = path.join(dossier, 'src/donnees/annonces.json');
let etat = 'bon', prix = 200000, nombre = 1; const demandes = [];
const jpeg = await sharp({ create: { width: 900, height: 600, channels: 3, background: '#a33' } }).withExif({ IFD3: { GPSLatitude: '48/1 0/1 0/1' } }).jpeg().toBuffer();
const s = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'), rend = (code, corps) => { r.statusCode = code; r.end(corps); }; demandes.push(u.pathname + u.search);
  if (etat === 'panne') return rend(500, '{}'); if (q.headers['x-api-key'] !== 'cle-d-essai') return rend(401, '{}');
  const biens = etat === 'vide' || u.searchParams.has('status') ? [] : Array.from({ length: nombre }, (_, i) => avec({ reference: `00.${String(i + 1).padStart(3, '0')}`, finance: { price: prix } })), debut = +u.searchParams.get('offset');
  rend(200, JSON.stringify({ ...(etat !== 'ancienne' && { full: true }), total: biens.length, data: biens.slice(debut, debut + 100) }));
});
await new Promise(ok => s.listen(0, '127.0.0.1', ok));
after(() => { s.close(); fs.rmSync(dossier, { recursive: true, force: true }); });
// Les photos sont en https : le faux réseau les remplace, l'API passe par le vrai serveur local
fs.writeFileSync(path.join(dossier, 'reseau.mjs'), `const vrai = fetch; globalThis.fetch = (u, o) => String(u).startsWith('https://exemple.invalid/') ? Promise.resolve(new Response(Buffer.from('${jpeg.toString('base64')}', 'base64'))) : vrai(u, o);`);
const lance = (env = {}) => new Promise(ok => execFile('node', ['--import', path.join(dossier, 'reseau.mjs'), 'scripts/annonces.mjs'], { env: { ...process.env, ANNONCES_FICHIER: '', ANNONCES_DOSSIER: dossier, PUBLIC_API_URL: `http://127.0.0.1:${s.address().port}/api/public`, PUBLIC_API_KEY: 'cle-d-essai', ...env } }, (e, a, b) => ok({ code: e?.code || 0, dit: a + b })));

test('lecture de l’API : aucune vue ajoutée, et jamais de site vidé', { timeout: 60000 }, async () => {
  let r = await lance(); assert.equal(r.code, 0, r.dit);
  const { annonces: [b] } = JSON.parse(fs.readFileSync(sortie, 'utf8')); assert.match(b.ph[0], /^biens\/appartement-2-pieces-00001-\w{10}-900x600$/);
  const photo = path.join(dossier, 'public/photos', `${b.ph[0]}-900.webp`); assert.equal((await sharp(photo).metadata()).exif, undefined); for (const l of [480, 800]) assert(fs.existsSync(photo.replace('-900.webp', `-${l}.webp`)));
  prix = 190000; nombre = 130; r = await lance(); const lus = JSON.parse(fs.readFileSync(sortie, 'utf8')).annonces; assert.equal(lus.length, 130, 'plus de cent biens : lus en plusieurs fois'); assert.equal(lus[0].p, 190000); nombre = 1;
  const avant = fs.readFileSync(sortie, 'utf8'); assert.doesNotMatch(avant, /cle-d-essai|https:/);
  const garde = async (env, mot) => { const x = await lance(env); assert.equal(x.code, 1); assert.match(x.dit, mot); assert.doesNotMatch(x.dit, /cle-d-essai/); assert.equal(fs.readFileSync(sortie, 'utf8'), avant); assert(fs.existsSync(photo)); };
  await garde({ PUBLIC_API_KEY: 'fausse' }, /401/); await garde({ PUBLIC_API_KEY: '' }, /absente/);
  etat = 'ancienne'; await garde({}, /incomplète/); etat = 'panne'; await garde({}, /500/); etat = 'vide'; await garde({}, /Aucun bien/);
  assert(!demandes.some(u => u.includes('cle'))); assert(demandes.every(u => u.startsWith('/api/public/properties?')), 'ouvrir une fiche ajouterait une vue');
});
