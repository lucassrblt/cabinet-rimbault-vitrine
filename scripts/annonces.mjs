// Prépare les annonces avant la fabrication du site : npm run annonces
//   PUBLIC_API_URL et PUBLIC_API_KEY   lit l'API de l'agence. La clé reste ici, elle n'entre dans aucune page.
//   ANNONCES_FICHIER=<export.json>     lit un export de la base à la place, pour travailler sans l'API.
// Écrit src/donnees/annonces.json et public/photos/biens/ (hors du dépôt).
// Au moindre doute (API en panne, réponse vide), le script s'arrête sans rien changer : la fabrication échoue et le site en ligne reste tel quel.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { reduire } from './photos.mjs';
import { traduire, vente } from './traduire.mjs';

const RACINE = process.env.ANNONCES_DOSSIER || process.cwd(), va = (...p) => path.join(RACINE, ...p);
const SORTIE = va('src/donnees/annonces.json'), PHOTOS = va('public/photos/biens'), CACHE = va('.next/cache/annonces'); // .next/cache est gardé d'une fabrication à l'autre par l'hébergeur
const EN_LIGNE = ['DISPONIBLE', 'SOUS_OFFRE', 'SOUS_COMPROMIS'], UN_JOUR = 864e5;
const DEBUT = new Date().toISOString(); // avant toute lecture : une modification plus récente n'est peut-être pas dans le site
const empreinte = t => createHash('sha256').update(t).digest('hex').slice(0, 10), ouvre = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };

async function essaie(url, options) { // une coupure passagère n'arrête pas la fabrication
  for (let i = 1; ; i++) {
    try { const r = await fetch(url, { ...options, signal: AbortSignal.timeout(20000) }); if (r.status < 500 || i > 2) return r; } catch (e) { if (i > 2) throw e; }
    await new Promise(ok => setTimeout(ok, i * 300));
  }
}

async function lireApi() {
  const base = (process.env.PUBLIC_API_URL || '').replace(/\/+$/, '').replace(/\/api\/public$/, ''), clef = process.env.PUBLIC_API_KEY;
  if (!base || !clef) throw Error('PUBLIC_API_URL ou PUBLIC_API_KEY est absente. Sans l’API : ANNONCES_FICHIER=<export.json>');
  const appel = async chemin => {
    const r = await essaie(`${base}/api/public/properties${chemin}`, { headers: { 'X-API-Key': clef, Accept: 'application/json' } });
    if (!r.ok) throw Error(`L’API répond ${r.status} pour /properties${chemin.split('?')[0]}`);
    const { data } = await r.json(); if (!data) throw Error('Réponse de l’API sans données'); return data;
  };
  // Ouvrir une fiche ajoute une vue à son compteur. Une fiche inchangée depuis moins d'un jour n'est donc pas relue
  const lue = b => empreinte(JSON.stringify(b)), sansDate = b => lue({ ...b, updatedAt: 0 }), avant = await appel('?limit=100'), gardees = ouvre(va('.next/cache/annonces/fiches.json')) || {}, fiches = {};
  let relues = 0;
  for (const b of avant) {
    const g = gardees[b.reference]; if (g && g.liste === lue(b) && Date.now() - g.le < UN_JOUR) { fiches[b.reference] = g; continue; }
    fiches[b.reference] = { bien: await appel(`/${encodeURIComponent(b.reference)}`), le: Date.now(), liste: '' }; relues++;
  }
  // La vue ajoutée change la date du bien : on note la liste d'après, sauf si le bien lui-même a changé entre-temps (date de plus de 3 s après la lecture, car la liste ne montre pas tout)
  if (relues) { const apres = await appel('?limit=100'); for (const b of avant) { const x = apres.find(y => y.reference === b.reference); if (x && !fiches[b.reference].liste && sansDate(x) === sansDate(b) && !(Date.parse(x.updatedAt) > fiches[b.reference].le + 3000)) fiches[b.reference].liste = lue(x); } }
  fs.mkdirSync(CACHE, { recursive: true }); fs.writeFileSync(path.join(CACHE, 'fiches.json'), JSON.stringify(fiches));
  return { source: `API, ${relues} fiches lues`, biens: Object.values(fiches).map(x => x.bien), vendus: await appel('?status=VENDU&limit=100') };
}
function lireFichier(f) {
  const biens = JSON.parse(fs.readFileSync(f, 'utf8')).map(x => x.bien).filter(b => b.isPublished);
  return { source: `export ${path.basename(f)}`, biens: biens.filter(b => EN_LIGNE.includes(b.status)), vendus: biens.filter(b => b.status === 'VENDU') };
}

const fichier = process.env.ANNONCES_FICHIER, { source, biens, vendus } = fichier ? lireFichier(fichier) : await lireApi();
const tous = biens.map(b => ({ ...traduire(b), ref: b.reference })).sort((a, b) => a.ordre - b.ordre || b.date.localeCompare(a.date)), bons = [], tailles = {};
const NEUVES = `${PHOTOS}-neuves`; fs.rmSync(NEUVES, { recursive: true, force: true }); fs.mkdirSync(NEUVES, { recursive: true });

// Les photos sont servies par le site, réduites et sans les informations de l'appareil (position GPS comprise)
async function photo(id, { url }) {
  const nom = `${id}-${empreinte(url)}`, garde = path.join(CACHE, 'photos', empreinte(url)), fiche = path.join(garde, 'taille.json');
  if (!ouvre(fiche)) {
    const r = await essaie(url); if (r.status >= 400 && r.status < 500) return null; if (!r.ok) throw Error(`Photo illisible (${r.status})`);
    fs.mkdirSync(garde, { recursive: true });
    fs.writeFileSync(fiche, JSON.stringify(await reduire(Buffer.from(await r.arrayBuffer()), l => path.join(garde, `${l}.webp`))));
  }
  const taille = ouvre(fiche); for (const l of taille.largeurs) fs.copyFileSync(path.join(garde, `${l}.webp`), path.join(NEUVES, `${nom}-${l}.webp`));
  tailles[`biens/${nom}`] = taille; return `biens/${nom}`;
}
for (const { bien, refus, photos, manques, ref } of tous) {
  if (refus) { console.warn(`${ref} : pas affiché, ${refus}`); continue; }
  const faites = []; for (let i = 0; i < photos.length; i += 4) faites.push(...await Promise.all(photos.slice(i, i + 4).map(async p => ({ nom: await photo(bien.id, p), vue: p.vue }))));
  const bonnes = faites.filter(p => p.nom); if (bonnes.length < faites.length) console.warn(`${ref} : ${faites.length - bonnes.length} photo(s) introuvable(s)`);
  if (!bonnes.length) { console.warn(`${ref} : pas affiché, aucune photo`); continue; }
  bons.push({ ...bien, ph: bonnes.map(p => p.nom), vues: bonnes.map(p => p.vue) });
  if (manques.length) console.log(`${ref} : manque ${manques.join(', ')}`);
}
if (!bons.length) throw Error('Aucun bien à afficher : le site en ligne est gardé tel quel.');
if (new Set(bons.map(b => b.id)).size !== bons.length) throw Error('Deux biens ont la même adresse de page.');

const ventes = vendus.filter(b => b.soldAt).sort((a, b) => b.soldAt.localeCompare(a.soldAt)).map(vente).filter(Boolean).slice(0, 3);
fs.rmSync(PHOTOS, { recursive: true, force: true }); fs.renameSync(NEUVES, PHOTOS);
fs.mkdirSync(path.dirname(SORTIE), { recursive: true }); fs.writeFileSync(SORTIE, JSON.stringify({ annonces: bons, ventes, tailles }, null, 1) + '\n');
fs.writeFileSync(va('public/mise-a-jour.json'), JSON.stringify({ donnees: DEBUT }) + '\n'); // lu par l'admin de l'agence, qui dit si le site est à jour
console.log(`${bons.length} biens sur ${tous.length}, ${ventes.length} ventes. Source : ${source}`);
