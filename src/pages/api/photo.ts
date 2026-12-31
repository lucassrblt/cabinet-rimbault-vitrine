import type { NextApiRequest, NextApiResponse } from 'next';
import { essaie } from '../../../scripts/lire.mjs';
import { reduireA } from '../../../scripts/reduire.mjs';
import { lireOuDerniere } from '../../donnees/direct';
import { largeurs } from '../../donnees/largeurs.mjs';

// Une photo de bien ajoutée depuis la fabrication (next.config.ts) : réduite, sans les informations de l'appareil (position GPS comprise), puis gardée par l'hébergeur.
// Seules les photos des annonces en ligne sont servies, et jamais l'original ni son adresse.
export default async function photo(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store'); // remplace la règle d'un an de next.config.ts tant que la photo n'est pas prête
  if (!['GET', 'HEAD'].includes(req.method || '')) return res.status(405).setHeader('Allow', 'GET').end();
  const [, nom, l, largeur] = String(req.query.nom).match(/^([a-z0-9-]+-(\d+)x\d+)-(\d+)\.webp$/) || [];
  if (!nom || !largeurs(+l).includes(+largeur)) return res.status(404).end();
  const url = (await lireOuDerniere()).sources.get(`biens/${nom}`); if (!url) return res.status(404).end();
  try {
    const r = await essaie(url, {}, 12000); if (!r.ok) throw Error(`réponse ${r.status}`);
    const image = await reduireA(Buffer.from(await r.arrayBuffer()), +largeur);
    res.setHeader('Content-Type', 'image/webp').setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('Netlify-CDN-Cache-Control', 'public, durable, max-age=31536000, immutable'); // une seule réduction pour tous les visiteurs, jusqu'à la mise en ligne suivante
    return res.status(200).send(image);
  } catch (e) { console.error(`Photo non servie : ${(e as Error).name}`); return res.status(502).end(); }
}
