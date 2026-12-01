// Le Registre : un bien prêt à afficher, côté serveur comme côté navigateur.
// Tout vient de `PropertyView` (API) ; les dérivés (type court, pièces, photo
// d'aperçu) sont calculés une fois sur le serveur (`donnees.ts`).
import type { PropertyImageView, PropertyView } from "@/lib/property/view";

export const RACINE = "/v/registre";

export type BienRegistre = {
  view: PropertyView;
  /** Adresse partageable de la fiche : /v/registre/biens/<réf>. */
  href: string;
  /** « Appartement », « Studio », « Maison » : la colonne « Bien ». */
  type: string;
  /** Nombre de pièces, s'il est saisi. */
  pieces: number | null;
  /** Photos de la fiche, la photo d'accrochage d'abord. */
  photos: PropertyImageView[];
  /** Photo de l'aperçu (survol, focus, planche, mobile). */
  apercu: PropertyImageView | null;
};

/** Ce que la fiche montre du registre autour d'elle (rang, voisins). */
export type Voisins = {
  rang: number;
  total: number;
  precedent: { reference: string; href: string } | null;
  suivant: { reference: string; href: string } | null;
};
