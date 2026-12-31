// Réduit une photo en WebP. Les informations de l'appareil, position GPS comprise, sont retirées.
import sharp from 'sharp';
import { largeurs } from '../src/donnees/largeurs.mjs';
const FORMAT = { quality: 76, effort: 6 };

/** Toutes les largeurs, écrites sur le disque. */
export async function reduire(source, chemin) {
  const image = sharp(await sharp(source).rotate().toBuffer()), { width, height } = await image.metadata(), l = largeurs(width);
  for (const x of l) await image.clone().resize(x).webp(FORMAT).toFile(chemin(x));
  return { largeurs: l, l: l.at(-1), h: Math.round(l.at(-1) * height / width) };
}
/** Une seule largeur, en mémoire. */
export const reduireA = (source, largeur) => sharp(source).rotate().resize(largeur).webp(FORMAT).toBuffer();
/** Taille de la photo une fois redressée et réduite. `source` peut n'être que le début du fichier. */
export async function taille(source) {
  const { width, height } = (await sharp(source, { failOn: 'none' }).metadata()).autoOrient, l = Math.min(width, 1800);
  return { l, h: Math.round(l * height / width) };
}
