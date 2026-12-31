// Photos du site : npm run photos -- <dossier de JPEG>, qui écrit public/photos/<nom>-<largeur>.webp et les ajoute à src/donnees/photos.json.
// Photos des biens : scripts/annonces.mjs s'en charge à la fabrication, src/pages/api/photo.ts pour celles ajoutées depuis.
import fs from 'node:fs';
import path from 'node:path';
import { reduire } from './reduire.mjs';
const dossier = process.argv[2], liste = 'src/donnees/photos.json', tailles = JSON.parse(fs.readFileSync(liste, 'utf8'));
if (!dossier) throw Error('Indiquez le dossier des photos.');
for (const f of fs.readdirSync(dossier).filter(f => /\.jpe?g$/i.test(f)).sort()) { const nom = f.replace(/\.\w+$/, ''); tailles[nom] = await reduire(path.join(dossier, f), l => `public/photos/${nom}-${l}.webp`); }
fs.writeFileSync(liste, JSON.stringify(tailles, null, 1) + '\n');
