import type { NextApiRequest, NextApiResponse } from 'next';

// Reçoit les formulaires du site et les transmet à l'API de l'agence, qui les enregistre et prévient l'agence par e-mail.
// La clé reste ici. Mur fermé, src/proxy.ts couvre aussi cette adresse.
export const config = { api: { bodyParser: { sizeLimit: '20kb' } } };

const SUJETS: Record<string, string> = { visiter: 'BIEN_SALE', vendre: 'ESTIMATION', bailleur: 'MISE_EN_LOCATION', locataire: 'RECHERCHE', recherche: 'RECHERCHE', louer: 'BIEN_RENT' };
const TYPES: Record<string, string> = { appartement: 'APPARTEMENT', maison: 'MAISON', commerce: 'LOCAL_COMMERCIAL' };

export default async function demande(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).setHeader('Allow', 'POST').json({ ok: false });
  // Un autre site ne peut pas envoyer de demande depuis le navigateur d'un visiteur
  const site = req.headers['sec-fetch-site'];
  if ((site && site !== 'same-origin') || !/^application\/json\b/.test(req.headers['content-type'] || '') || !req.body || typeof req.body !== 'object') return res.status(400).json({ ok: false });

  const lit = (nom: string, max: number) => { const v = req.body[nom]; return typeof v === 'string' ? v.trim().slice(0, max) : ''; };
  const nom = lit('nom', 80), joindre = lit('joindre', 200), message = lit('message', 2000), adresse = lit('adresse', 300), projet = lit('projet', 20), type = lit('type', 20), bien = lit('bien', 40);
  const estimation = projet === 'estimation';
  if (!nom || !joindre || (estimation && (!Object.hasOwn(TYPES, type) || !adresse))) return res.status(400).json({ ok: false });

  const personne = { name: nom, ...(joindre.includes('@') ? { email: joindre } : { phone: joindre }), ...(message && { message }) };
  const navigateur = (req.headers['user-agent'] || '').slice(0, 300), page = lit('page', 200), website = lit('website', 200); // website : champ piège, rempli par les robots seulement
  const corps = estimation
    ? { propertyType: TYPES[type], address: adresse, situation: 'vente', ...personne, source: 'vitrine', userAgent: navigateur, website }
    : { subject: Object.hasOwn(SUJETS, projet) ? SUJETS[projet] : 'OTHER', ...(bien && { propertyReference: bien }), ...(adresse && ['vendre', 'bailleur'].includes(projet) && { propertyAddress: adresse }), contact: personne, meta: { source: 'vitrine', page, userAgent: navigateur }, website };

  const base = (process.env.PUBLIC_API_URL || '').replace(/\/+$/, '').replace(/\/api\/public$/, ''), clef = process.env.PUBLIC_API_KEY;
  if (!base || !clef) { console.error('Demande non transmise : PUBLIC_API_URL ou PUBLIC_API_KEY est absente'); return res.status(500).json({ ok: false }); }
  try {
    // Pas de second essai : une réponse lente a pu être enregistrée, la demande partirait en double
    const r = await fetch(`${base}/api/public/${estimation ? 'evaluation' : 'contact'}`, { method: 'POST', headers: { 'X-API-Key': clef, 'Content-Type': 'application/json' }, body: JSON.stringify(corps), signal: AbortSignal.timeout(9000) });
    if (r.ok) return res.status(200).json({ ok: true });
    console.error(`Demande non transmise : l’API répond ${r.status}`); // jamais les coordonnées du visiteur dans les journaux
  } catch (e) { console.error(`Demande non transmise : ${(e as Error).name}`); }
  return res.status(502).json({ ok: false });
}
