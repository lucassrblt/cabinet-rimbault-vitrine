import { ANNONCES } from './annonces';

export type Annonce = {
  id: string; surnom?: string; exemple?: boolean; une?: boolean; x?: boolean; loc?: boolean;
  type: string; n: number; pieces?: string; q: string; pres: string; m: number; p: number;
  net?: number; pct?: string; ch?: number; depot?: number; // honoraires de l'acquéreur ; provision et dépôt d'une location
  ph: string[]; court: string; infos?: string; t: string; lieu: string; f: string[];
  s?: [string, number][]; reste?: string; l: [string, string][]; c: [string, string][];
  e: [string, number, string, number, number?, number?]; an?: number; note?: string;
};
export type Bien = Annonce & { url: string; d: string; titre: string; nom: string; prix: string; hon: string; s: [string, number][] };

export const euros = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0€';
export const nombre = (n: number, k = n % 1 ? 2 : 0) => n.toFixed(k).replace('.', ',');

// Tout ce qui se déduit d'une annonce
export const LISTE: Bien[] = ANNONCES.map(b => {
  const pieces = b.pieces || (b.n > 1 ? `${b.n} pièces` : ''), nom = pieces ? `${b.type} ${pieces}` : b.type;
  const titre = `${b.type === 'Appartement' ? pieces : nom} de ${Math.round(b.m)}\u00a0m²`;
  // Location : honoraires du locataire au mètre carré, selon le barème du 16 janvier 2026
  const bail = 12.1 * b.m, lieux = 3.03 * b.m, exact = (v: number) => nombre(v, 2) + '\u00a0€', ch = b.ch || 0;
  const c: [string, string][] = b.loc ? [['Loyer hors charges', `${euros(b.p - ch)} par mois`], ['Provision pour charges', `${euros(ch)} par mois, régularisée chaque année`], ['Dépôt de garantie', euros(b.depot || 0)], ['Honoraires, visite, dossier et bail', exact(bail)], ['Honoraires, état des lieux', exact(lieux)], ...b.c] : b.c;
  return {
    ...b, c, titre, s: b.s || [], url: `/${b.id}`, d: `${nom}, ${nombre(b.m)} m²`,
    nom: `${b.surnom ? b.surnom + ', ' : ''}${titre}, ${b.q.replace(/^(Quartier|Bords)/, m => m.toLowerCase())}`,
    prix: euros(b.p) + (b.loc ? ' par mois' : ''),
    hon: b.loc ? `Charges comprises, dont ${euros(ch)} de provision. Honoraires à la charge du locataire : ${exact(bail + lieux)}, dont ${exact(lieux)} pour l’état des lieux.`
      : b.net ? `Honoraires : ${b.pct} % TTC du prix hors honoraires, à la charge de l’acquéreur. Prix hors honoraires : ${euros(b.net)}.` : 'Honoraires à la charge du vendeur.',
  };
});
export const VEDETTES = [...LISTE.filter(b => b.une), ...LISTE.filter(b => !b.une)];
