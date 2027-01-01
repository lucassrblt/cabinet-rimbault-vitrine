import type { NextApiRequest, NextApiResponse } from 'next';
import { essaie } from '../../../scripts/lire.mjs';
import { reduireA } from '../../../scripts/reduire.mjs';
import { origine } from '../../donnees/direct';
import { largeurs } from '../../donnees/largeurs.mjs';

// Une photo de bien ajoutée depuis la fabrication (next.config.ts) : réduite, sans les informations de l'appareil (position GPS comprise), puis gardée par l'hébergeur.
// Seules les photos des annonces en ligne sont réduites, et jamais l'original ni son adresse ne sortent. Une photo retirée quitte le cache de l'hébergeur en sept jours au plus.
export default async function photo(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store'); // remplace la règle d'un an de next.config.ts tant que la photo n'est pas prête
  if (!['GET', 'HEAD'].includes(req.method || '')) return res.status(405).setHeader('Allow', 'GET').end();
  const [, nom, l, largeur] = String(req.query.nom).match(/^([a-z0-9-]+-(\d+)x\d+)-(\d+)\.webp$/) || [];
  if (!nom || !largeurs(+l).includes(+largeur)) return res.status(404).end();
  const url = await origine(`biens/${nom}`); if (!url) return res.status(url === null ? 404 : 503).end();
  try {
    const r = await essaie(url, {}, 12000); if (!r.ok) throw Error(`réponse ${r.status}`);
    const image = await reduireA(Buffer.from(await r.arrayBuffer()), +largeur);
    res.setHeader('Content-Type', 'image/webp').setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('Netlify-CDN-Cache-Control', 'public, durable, max-age=604800'); // une seule réduction pour tous les visiteurs
    res.setHeader('Netlify-Vary', 'query=nom'); // « ?z=1 », « ?z=2 »… ne refont pas le travail
    return res.status(200).send(image);
  } catch (e) { console.error(`Photo non servie : ${(e as Error).name}`); return res.status(502).end(); }
}
