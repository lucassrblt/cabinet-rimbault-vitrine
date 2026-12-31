import donnees from './annonces.json'; // écrit par scripts/annonces.mjs avant chaque fabrication

export type Annonce = {
  id: string; ref: string; surnom?: string; accroche: string; x?: boolean; loc?: boolean; offre?: string;
  type: string; n: number; pieces?: string; q: string; pres: string; m: number; p: number;
  net?: number; pct?: string; honoraires?: string; ch?: number; depot?: number; bail?: number; lieux?: number; // honoraires de l'acquéreur ; provision, dépôt et honoraires d'une location
  ph: string[]; vues: string[]; court: string; infos?: string; t: string; lieu: string; f: string[];
  s?: [string, number][]; reste?: string; l: [string, string][]; c: [string, string][];
  e: [string, number | null, string, number | null, number | null, number | null]; an?: number; note?: string;
};
export type Bien = Annonce & { url: string; d: string; ou: string; titre: string; nom: string; prix: string; hon: string; s: [string, number][] };

export const euros = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0€';
export const nombre = (n: number, k = n % 1 ? 2 : 0) => n.toFixed(k).replace('.', ',');

// Tout ce qui se déduit d'une annonce
export const LISTE: Bien[] = (donnees.annonces as unknown as Annonce[]).map(b => {
  const pieces = b.pieces || (b.n > 1 ? `${b.n} pièces` : ''), nom = pieces ? `${b.type} ${pieces}` : b.type;
  const titre = `${b.type === 'Appartement' && pieces ? pieces : nom} de ${Math.round(b.m)}\u00a0m²`;
  // Location : honoraires du locataire au mètre carré, selon le barème du 16 janvier 2026
  const ou = b.q.replace(/^(Quartier|Bords)/, m => m.toLowerCase()); // vide si le quartier est inconnu
  const bail = b.bail || 12.1 * b.m, lieux = b.lieux || 3.03 * b.m, exact = (v: number) => nombre(v, 2) + '\u00a0€', ch = b.ch || 0;
  const c: [string, string][] = b.loc ? [['Loyer hors charges', `${euros(b.p - ch)} par mois`], ['Provision pour charges', `${euros(ch)} par mois, régularisée chaque année`], ['Dépôt de garantie', euros(b.depot || 0)], ['Honoraires, visite, dossier et bail', exact(bail)], ['Honoraires, état des lieux', exact(lieux)], ...b.c] : b.c;
  return {
    ...b, c, titre, ou, s: b.s || [], url: `/${b.id}`, d: `${nom}, ${nombre(b.m)} m²`,
    nom: `${b.surnom ? b.surnom + ', ' : ''}${titre}${ou && `, ${ou}`}`,
    prix: euros(b.p) + (b.loc ? ' par mois' : ''),
    hon: b.honoraires ? b.honoraires : b.loc ? `Charges comprises, dont ${euros(ch)} de provision. Honoraires à la charge du locataire : ${exact(bail + lieux)}, dont ${exact(lieux)} pour l’état des lieux.`
      : b.net ? `Honoraires : ${b.pct} % TTC du prix hors honoraires, à la charge de l’acquéreur. Prix hors honoraires : ${euros(b.net)}.` : 'Honoraires à la charge du vendeur.',
  };
});
// Les ventes réelles, montrées à partir de trois
export const VENTES = (donnees.ventes as string[][]).length < 3 ? [] : donnees.ventes as string[][];
