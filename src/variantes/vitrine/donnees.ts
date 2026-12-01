// Données de la Vitrine, côté serveur : le résumé d'un bien pour les
// composants clients, la phrase serif, les mesures. Tout vient de
// `PropertyView` (API) ; une valeur absente reste vide et n'est pas affichée.
import { type PropertyView, referenceLabel } from "@/lib/property/view";
import { photosFiche, serifSpaces } from "@/socle/donnees";
import { type BienVitrine, liens } from "./liens";

/** « l’appartement », « la maison » (formule de la fiche du site). */
function objetDe(view: PropertyView): string {
  switch (view.propertyType) {
    case "APPARTEMENT":
      return view.head === "Studio" ? "le studio" : "l’appartement";
    case "MAISON":
      return "la maison";
    case "VILLA":
      return "la villa";
    case "LOFT":
      return "le loft";
    default:
      return "le bien";
  }
}

/** `photos` : les photos vérifiées (`photosVerifiees`) quand on les a. */
export function bienVitrine(
  view: PropertyView,
  photos?: readonly { src: string; alt: string }[],
): BienVitrine {
  const premiere = photosFiche(view)[0];
  const photo = photos
    ? (photos[0] ?? null)
    : premiere
      ? { src: premiere.url, alt: premiere.alt }
      : null;
  return {
    reference: view.reference,
    refLabel: referenceLabel(view.reference),
    type: view.head,
    titre: view.title,
    lieu: view.place,
    prix: serifSpaces(view.priceLabel),
    fiche: liens.fiche(view.reference),
    photo,
    objet: objetDe(view),
    location: view.transaction === "LOCATION",
  };
}

const PHRASE_MAX = 150;

/**
 * Phrase serif d'un bien : le début de sa description telle que l'API la
 * donne, jamais réécrite, coupée à la dernière phrase qui tient. `null` sans
 * texte.
 */
export function phraseDe(view: PropertyView): string | null {
  const premier = view.paragraphs[0]?.trim();
  if (!premier) return null;
  if (premier.length <= PHRASE_MAX) return premier;
  const phrases = premier.match(/[^.!?…]+[.!?…]+(\s|$)/g) ?? [];
  let out = "";
  for (const p of phrases) {
    if ((out + p).trim().length > PHRASE_MAX) break;
    out += p;
  }
  return out.trim() || null;
}

/** « En exclusivité », « Sous offre » : seulement ce que l'API dit. */
export function marqueDe(view: PropertyView): string | null {
  const m = [view.statusLabel, view.isExclusive ? "En exclusivité" : null]
    .filter(Boolean)
    .join(", ");
  return m || null;
}

/** « 59,5 m², 2 chambres » : les seules mesures connues. */
export function mesuresDe(view: PropertyView): string | null {
  const chambres = view.facts.find((f) => f.label.startsWith("Chambre"));
  const parts = [
    view.surfaceLabel,
    chambres ? `${chambres.value} ${chambres.label.toLowerCase()}` : null,
  ].filter((x): x is string => !!x);
  return parts.length ? parts.join(", ") : null;
}
