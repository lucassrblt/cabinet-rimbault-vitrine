// Réduit des photos en WebP, en plusieurs largeurs. Les métadonnées de l'appareil sont retirées.
// Photos du site : npm run photos -- <dossier de JPEG>, qui écrit public/photos/<nom>-<largeur>.webp et les ajoute à src/donnees/photos.json.
// Photos des biens : scripts/annonces.mjs s'en charge.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
const LARGEURS = [480, 800, 1200, 1800];
export async function reduire(source, chemin) {
  const image = sharp(await sharp(source).rotate().toBuffer()), { width, height } = await image.metadata();
  const l = [...new Set([...LARGEURS.filter(x => x < width), Math.min(width, 1800)])];
  for (const x of l) await image.clone().resize(x).webp({ quality: 76, effort: 6 }).toFile(chemin(x));
  return { largeurs: l, l: l.at(-1), h: Math.round(l.at(-1) * height / width) };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dossier = process.argv[2], liste = 'src/donnees/photos.json', tailles = JSON.parse(fs.readFileSync(liste, 'utf8'));
  if (!dossier) throw Error('Indiquez le dossier des photos.');
  for (const f of fs.readdirSync(dossier).filter(f => /\.jpe?g$/i.test(f)).sort()) { const nom = f.replace(/\.\w+$/, ''); tailles[nom] = await reduire(path.join(dossier, f), l => `public/photos/${nom}-${l}.webp`); }
  fs.writeFileSync(liste, JSON.stringify(tailles, null, 1) + '\n');
}
