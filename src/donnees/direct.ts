import { absente, apiReglee, assemble, empreinte, essaie, lireApi, nomPhoto } from '../../scripts/lire.mjs';
import fige from './annonces.json'; // écrit par scripts/annonces.mjs à la fabrication
import { type Annonce, type Bien, completer } from './biens';

// Les annonces, lues dans l'API pendant que le site est en ligne. À n'appeler que côté serveur : la clé et l'adresse des photos d'origine n'en sortent pas.
//   Une page est refaite quand l'admin prévient le site (src/pages/api/actualiser.ts), sinon à la première visite passé FRAICHEUR.
//   Si la lecture échoue, `lire` échoue aussi : Next garde alors la dernière page réussie.
export const FRAICHEUR = 60; // en secondes
export type Donnees = { liste: Bien[]; ventes: string[][]; sources: Map<string, string> }; // sources : nom d'une photo sur le site, adresse de l'original

// Partagé par toutes les pages d'un même serveur : refaire vingt pages ne lit l'API qu'une fois
type Taille = { l: number; h: number };
type Memoire = { lecture?: { le: number; promesse: Promise<Donnees> }; derniere?: Donnees; tailles: Map<string, Taille> };
const global = globalThis as { annoncesDirect?: Memoire }, memoire: Memoire = (global.annoncesDirect ??= { tailles: new Map<string, Taille>() });

const prepare = (a: { annonces: unknown; ventes: unknown }, sources = new Map<string, string>()): Donnees => ({ liste: (a.annonces as Annonce[]).map(completer), ventes: (a.ventes as string[][]).length < 3 ? [] : a.ventes as string[][], sources }); // les ventes réelles, montrées à partir de trois
const connues = new Map((fige.annonces as unknown as Annonce[]).flatMap(b => b.ph).map(nom => { const [, e, l, h] = nom.match(/-(\w{10})-(\d+)x(\d+)$/) || []; return [e, { l: +l, h: +h }]; }));

// La taille d'une photo ajoutée depuis la fabrication : notée par l'admin à l'envoi, sinon lue au début du fichier
type Image = { url: string; largeur: number; hauteur: number };
async function mesure({ url, largeur, hauteur }: Image): Promise<Taille | null> {
  const e = empreinte(url), deja = connues.get(e) || memoire.tailles.get(e); if (deja) return deja;
  if (largeur && hauteur) { const l = Math.min(largeur, 1800); return { l, h: Math.round(l * hauteur / largeur) }; }
  const { taille } = await import('../../scripts/reduire.mjs'); // seulement pour une photo nouvelle : le reste du site n'en dépend pas
  for (const debut of [true, false]) {
    const r = await essaie(url, debut ? { headers: { Range: 'bytes=0-262143' } } : {}, 8000);
    if (absente(r)) return null; if (!r.ok) throw Error(`Photo illisible (${r.status})`);
    try { const t = await taille(Buffer.from(await r.arrayBuffer())); memoire.tailles.set(e, t); return t; } catch { if (r.status === 200) break; }
  }
  console.error('Photo ignorée : fichier illisible'); return null;
}

async function lireMaintenant(): Promise<Donnees> {
  const sources = new Map<string, string>();
  const pretes = await assemble(await lireApi(8000), async (id: string, image: Image) => { const t = await mesure(image); if (!t) return null; const nom = nomPhoto(id, image.url, t); sources.set(nom, image.url); return nom; });
  return (memoire.derniere = prepare(JSON.parse(JSON.stringify(pretes)), sources)); // la même forme que le fichier de la fabrication
}

/** Pendant la fabrication, ou sans l'API (ANNONCES_FICHIER) : les annonces écrites par scripts/annonces.mjs. */
function sansApi() {
  if (process.env.NEXT_PHASE === 'phase-production-build' || process.env.ANNONCES_FICHIER) return true;
  if (!apiReglee()) console.error('PUBLIC_API_URL ou PUBLIC_API_KEY est absente : le site reste sur les annonces de sa fabrication');
  return !apiReglee();
}

export function lire(): Promise<Donnees> {
  if (sansApi()) return Promise.resolve(prepare(fige));
  if (memoire.lecture && Date.now() - memoire.lecture.le < 10000) return memoire.lecture.promesse;
  const lecture = memoire.lecture = { le: Date.now(), promesse: lireMaintenant() };
  lecture.promesse.catch(e => console.error(`Annonces non relues, le site garde les dernières connues : ${e.message}`)); // un échec est retenu dix secondes aussi : l'API en panne n'est pas harcelée
  return lecture.promesse;
}
/** Force la prochaine lecture à interroger l'API. */
export const relire = () => { memoire.lecture = undefined; return lire(); };
/** Pour le plan du site, que Next ne garde pas lui-même. */
export const lireOuDerniere = () => lire().catch(() => memoire.derniere || prepare(fige));
/** L'adresse de l'original d'une photo en ligne ; null si aucune annonce ne la montre, undefined si l'API en panne empêche de le savoir. */
export async function origine(nom: string): Promise<string | null | undefined> {
  try {
    const url = (await lire()).sources.get(nom); if (url) return url;
    // Un autre serveur a pu refaire la page à l'instant : on relit, mais pas plus d'une fois toutes les deux secondes
    return (memoire.lecture && Date.now() - memoire.lecture.le > 2000 ? await relire() : await lire()).sources.get(nom) ?? null;
  } catch { return memoire.derniere?.sources.get(nom); }
}
