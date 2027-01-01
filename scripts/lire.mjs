// Lit les annonces de l'agence et applique les règles du site. Sert à la fabrication (scripts/annonces.mjs) et au site en ligne (src/donnees/direct.ts).
// L'admin recopie ces règles dans son src/lib/site-rules.ts : les deux doivent changer ensemble.
import { createHash } from 'node:crypto';
import { traduire, vente } from './traduire.mjs';

export const empreinte = t => createHash('sha256').update(t).digest('hex').slice(0, 10);

/** Une coupure passagère n'arrête pas la lecture. */
export async function essaie(url, options, delai = 20000) {
  for (let i = 1; ; i++) {
    try { const r = await fetch(url, { ...options, signal: AbortSignal.timeout(delai) }); if (r.status < 500 || i > 2) return r; } catch (e) { if (i > 2) throw e; }
    await new Promise(ok => setTimeout(ok, i * 300));
  }
}

/** Photo effacée du stockage. Tout autre refus (quota, trop de demandes) est passager : on garde alors les pages telles quelles. */
export const absente = r => [400, 404, 410].includes(r.status);

const reglages = () => ({ base: (process.env.PUBLIC_API_URL || '').replace(/\/+$/, '').replace(/\/api\/public$/, ''), clef: process.env.PUBLIC_API_KEY });
export const apiReglee = () => { const { base, clef } = reglages(); return !!base && !!clef; };

const EN_LIGNE = ['DISPONIBLE', 'SOUS_OFFRE', 'SOUS_COMPROMIS'];
export const separe = biens => ({ biens: biens.filter(b => EN_LIGNE.includes(b.status)), vendus: biens.filter(b => b.status === 'VENDU') });

/** `full=true` : biens complets et ventes en un seul appel. Contrairement à l'ouverture d'une fiche, il n'ajoute pas de vue au compteur du bien. */
export async function lireApi(delai) {
  const { base, clef } = reglages();
  if (!base || !clef) throw Error('PUBLIC_API_URL ou PUBLIC_API_KEY est absente. Sans l’API : ANNONCES_FICHIER=<export.json>');
  const lus = [], statuts = [...EN_LIGNE, 'VENDU'].map(s => `&status=${s}`).join('');
  for (;;) { // un second appel seulement au-delà de cent biens
    const r = await essaie(`${base}/api/public/properties?full=true&limit=100&offset=${lus.length}${statuts}`, { headers: { 'X-API-Key': clef, Accept: 'application/json' }, cache: 'no-store' }, delai).catch(e => { throw Error(`L’API ne répond pas (${e.cause?.code || e.name})`); }); // le message d'origine pourrait citer la clé
    if (!r.ok) throw Error(`L’API répond ${r.status}`);
    const { data, full, total } = await r.json();
    if (!Array.isArray(data) || !full) throw Error('Réponse de l’API incomplète'); // une API trop ancienne ne donnerait que cinq photos par bien
    lus.push(...data); if (!data.length || !(lus.length < total)) return separe(lus);
  }
}

/** Les annonces et les ventes telles que les pages les montrent. `photo(id, image)` rend le nom de la photo sur le site, ou null si elle est introuvable. */
export async function assemble({ biens, vendus }, photo, dit = () => {}) {
  const tous = biens.map(b => ({ ...traduire(b), ref: b.reference })).sort((a, b) => a.ordre - b.ordre || b.date.localeCompare(a.date)), annonces = [];
  for (const { bien, refus, photos, manques, ref } of tous) {
    if (refus) { dit(`${ref} : pas affiché, ${refus}`); continue; }
    const faites = []; for (let i = 0; i < photos.length; i += 4) faites.push(...await Promise.all(photos.slice(i, i + 4).map(async p => ({ nom: await photo(bien.id, p), vue: p.vue }))));
    const bonnes = faites.filter(p => p.nom); if (bonnes.length < faites.length) dit(`${ref} : ${faites.length - bonnes.length} photo(s) introuvable(s)`);
    if (!bonnes.length) { dit(`${ref} : pas affiché, aucune photo`); continue; }
    if (annonces.some(a => a.id === bien.id)) { dit(`${ref} : pas affiché, même adresse de page qu’un autre bien`); continue; }
    annonces.push({ ...bien, ph: bonnes.map(p => p.nom), vues: bonnes.map(p => p.vue) });
    if (manques.length) dit(`${ref} : manque ${manques.join(', ')}`);
  }
  if (!annonces.length) throw Error('Aucun bien à afficher : le site en ligne est gardé tel quel.');
  return { annonces, ventes: vendus.filter(b => b.soldAt).sort((a, b) => b.soldAt.localeCompare(a.soldAt)).map(vente).filter(Boolean).slice(0, 3) };
}

/** Le nom d'une photo porte sa taille : les pages n'ont rien d'autre à savoir d'elle. */
export const nomPhoto = (id, url, { l, h }) => `biens/${id}-${empreinte(url)}-${l}x${h}`;
