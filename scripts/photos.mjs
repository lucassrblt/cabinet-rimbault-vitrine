// Réduit des photos en WebP, en plusieurs largeurs : npm run photos -- <dossier de JPEG>
// Écrit public/photos/<nom>-<largeur>.webp et la liste des tailles dans src/donnees/photos.json. Les métadonnées de l'appareil sont retirées.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
const LARGEURS = [480, 800, 1200, 1800], dossier = process.argv[2], tailles = {};
if (!dossier) throw Error('Indiquez le dossier des photos.');
for (const f of fs.readdirSync(dossier).filter(f => /\.jpe?g$/i.test(f)).sort()) {
  const nom = f.replace(/\.\w+$/, ''), image = sharp(await sharp(path.join(dossier, f)).rotate().toBuffer()), {width, height} = await image.metadata();
  const l = [...new Set([...LARGEURS.filter(x => x < width), Math.min(width, 1800)])];
  for (const x of l) await image.clone().resize(x).webp({quality: 76, effort: 6}).toFile(`public/photos/${nom}-${x}.webp`);
  tailles[nom] = {largeurs: l, l: l.at(-1), h: Math.round(l.at(-1) * height / width)};
}
fs.writeFileSync('src/donnees/photos.json', JSON.stringify(tailles, null, 1) + '\n');
