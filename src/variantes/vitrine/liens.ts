// Adresses de la Vitrine et résumé d'un bien transmis aux composants
// clients (barre, panneau de visite). Pur : partagé serveur et navigateur.
import { liensDe } from "@/socle/versions";

export const RACINE = "/v/vitrine";
export const liens = liensDe(RACINE);

/** Demande de visite sans JavaScript : le formulaire de contact cite le bien. */
export function visiteHref(reference: string): string {
  return `${liens.contact}?ref=${encodeURIComponent(reference)}`;
}

/** « Prévenez-moi du prochain bien » sans JavaScript. */
export const ALERTE_HREF = `${liens.contact}?alerte=1`;

/** Ce que la barre et le panneau de visite savent d'un bien. */
export type BienVitrine = {
  reference: string;
  /** « Réf. 10.130 ». */
  refLabel: string;
  /** « Appartement 3 pièces ». */
  type: string;
  /** « Appartement 3 pièces, 59,5 m² ». */
  titre: string;
  /** « Asnières-sur-Seine, Impressionnistes », ou vide. */
  lieu: string;
  /** « 375 000 € », espaces lisibles en serif ; vide sans prix. */
  prix: string;
  fiche: string;
  photo: { src: string; alt: string } | null;
  /** « l’appartement », « la maison » : pour le message de visite. */
  objet: string;
  /** Location : « Visiter ce logement » se dit pareil, mais le message change. */
  location: boolean;
};

/** Message de visite prérempli, au ton du formulaire de la Galerie. */
export function messageVisite(bien: BienVitrine): string {
  return `Bonjour, je souhaite visiter ${bien.objet} ${bien.refLabel.replace("Réf.", "réf.")}.`;
}

/** Deux chiffres pour le compteur : « 02 ». */
export function deuxChiffres(n: number): string {
  return String(n).padStart(2, "0");
}

/** Ancre d'une photo de la fiche (planche → photo). */
export function photoId(n: number): string {
  return `photo-${n}`;
}

/** Message de « Prévenez-moi du prochain bien ». */
export const ALERTE_BASE = "Prévenez-moi du prochain bien mis en vente.";

export function messageAlerte(recherche: string): string {
  const r = recherche.trim();
  return r ? `${ALERTE_BASE}\nJe cherche : ${r}` : ALERTE_BASE;
}

/** Ancre de l'écran d'un bien sur l'accueil (« bien-10-130 »). */
export function ecranId(reference: string): string {
  return `bien-${reference.replace(/[^\w-]/g, "-")}`;
}
