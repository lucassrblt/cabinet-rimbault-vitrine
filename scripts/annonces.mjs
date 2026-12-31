// Prépare les annonces avant la fabrication du site : npm run annonces
//   PUBLIC_API_URL et PUBLIC_API_KEY   lit l'API de l'agence. La clé reste ici, elle n'entre dans aucune page.
//   ANNONCES_FICHIER=<export.json>     lit un export de la base à la place, pour travailler sans l'API.
// Écrit src/donnees/annonces.json et public/photos/biens/ (hors du dépôt). Une fois en ligne, le site lit l'API lui-même (src/donnees/direct.ts) :
// ces fichiers donnent les pages du premier affichage et évitent de réduire à nouveau les photos déjà connues.
// Au moindre doute (API en panne, réponse vide), le script s'arrête sans rien changer : la fabrication échoue et le site en ligne reste tel quel.
import fs from 'node:fs';
import path from 'node:path';
import { absente, assemble, empreinte, essaie, lireApi, nomPhoto, separe } from './lire.mjs';
import { reduire } from './reduire.mjs';

const RACINE = process.env.ANNONCES_DOSSIER || process.cwd(), va = (...p) => path.join(RACINE, ...p);
const SORTIE = va('src/donnees/annonces.json'), PHOTOS = va('public/photos/biens'), CACHE = va('.next/cache/annonces'); // .next/cache est gardé d'une fabrication à l'autre par l'hébergeur
const ouvre = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };

const lireFichier = f => separe(JSON.parse(fs.readFileSync(f, 'utf8')).map(x => x.bien).filter(b => b.isPublished));

const fichier = process.env.ANNONCES_FICHIER, lus = fichier ? lireFichier(fichier) : await lireApi();
const NEUVES = `${PHOTOS}-neuves`; fs.rmSync(NEUVES, { recursive: true, force: true }); fs.mkdirSync(NEUVES, { recursive: true });

// Les photos sont servies par le site, réduites et sans les informations de l'appareil (position GPS comprise)
async function photo(id, { url }) {
  const garde = path.join(CACHE, 'photos', empreinte(url)), fiche = path.join(garde, 'taille.json');
  if (!ouvre(fiche)) {
    const r = await essaie(url); if (absente(r)) return null; if (!r.ok) throw Error(`Photo illisible (${r.status})`);
    fs.mkdirSync(garde, { recursive: true });
    fs.writeFileSync(fiche, JSON.stringify(await reduire(Buffer.from(await r.arrayBuffer()), l => path.join(garde, `${l}.webp`))));
  }
  const taille = ouvre(fiche), nom = nomPhoto(id, url, taille);
  for (const l of taille.largeurs) fs.copyFileSync(path.join(garde, `${l}.webp`), path.join(NEUVES, `${path.basename(nom)}-${l}.webp`));
  return nom;
}
const pretes = await assemble(lus, photo, m => console.log(m));
fs.rmSync(PHOTOS, { recursive: true, force: true }); fs.renameSync(NEUVES, PHOTOS);
fs.mkdirSync(path.dirname(SORTIE), { recursive: true }); fs.writeFileSync(SORTIE, JSON.stringify(pretes, null, 1) + '\n');
console.log(`${pretes.annonces.length} biens sur ${lus.biens.length}, ${pretes.ventes.length} ventes. Source : ${fichier ? `export ${path.basename(fichier)}` : 'API'}`);
