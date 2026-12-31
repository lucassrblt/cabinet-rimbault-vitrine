import { createHash, timingSafeEqual } from 'node:crypto';
import type { NextApiRequest, NextApiResponse } from 'next';
import { empreinte } from '../../../scripts/lire.mjs';
import { adresseDe, adressePossible } from '../../../scripts/traduire.mjs';
import fige from '../../donnees/annonces.json';
import { relire } from '../../donnees/direct';

// Appelé par l'admin après chaque enregistrement : refait tout de suite les pages qui montrent des annonces.
//   Authorization: Bearer <SITE_REFRESH_TOKEN>   le même jeton que dans l'admin. Sans jeton réglé, personne n'entre.
//   { "biens": [{ reference, propertyType, characteristics: { rooms, roomsLabel } }] }   les biens touchés, avant et après : la page d'un bien retiré doit répondre 404
export const config = { api: { bodyParser: { sizeLimit: '20kb' } } };
const somme = (t: string) => createHash('sha256').update(t).digest();

export default async function actualiser(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  const jeton = process.env.SITE_REFRESH_TOKEN;
  if (!jeton || !timingSafeEqual(somme(req.headers.authorization || ''), somme(`Bearer ${jeton}`))) return res.status(401).json({ ok: false });
  if (req.method !== 'POST') return res.status(405).setHeader('Allow', 'POST').json({ ok: false });
  const touches = (Array.isArray(req.body?.biens) ? req.body.biens.slice(0, 20) : []).filter((b: unknown) => b && typeof b === 'object').map(adresseDe);
  try {
    // Un second enregistrement a pu arriver pendant qu'on refaisait les pages : on relit, et on recommence si les annonces ont changé
    for (let faite = '', tour = 0; tour < 4; tour++) {
      const { liste, ventes } = await relire(), marque = empreinte(JSON.stringify([liste, ventes])); if (marque === faite) break; faite = marque;
      const fiches = new Set<string>([...liste.map(b => b.id), ...fige.annonces.map(b => b.id), ...touches]);
      const faites = await Promise.allSettled(['/', '/biens', '/404', ...[...fiches].filter(adressePossible).map(id => `/${id}`)].map(u => res.revalidate(u)));
      const rate = faites.find(f => f.status === 'rejected'); if (rate) throw rate.reason;
    }
    return res.status(200).json({ ok: true });
  } catch (e) { console.error(`Pages non refaites : ${(e as Error).message}`); return res.status(502).json({ ok: false }); }
}
