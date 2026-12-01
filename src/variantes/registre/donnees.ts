// Données du Registre : uniquement des dérivés du socle (`listViews`,
// `photosFiche`, `photoAccrochage`). Rien n'est inventé : une valeur absente
// disparaît de l'affichage.
import "server-only";
import { agency } from "@/lib/agency";
import type { PropertyView } from "@/lib/property/view";
import { photoAccrochage, photosFiche } from "@/socle/donnees";
import { liensDe } from "@/socle/versions";
import { type BienRegistre, RACINE } from "./types";

export const liens = liensDe(RACINE);

const TYPES: Partial<Record<PropertyView["propertyType"], string>> = {
  APPARTEMENT: "Appartement",
  MAISON: "Maison",
  VILLA: "Villa",
  TERRAIN: "Terrain",
  LOCAL_COMMERCIAL: "Local",
  BUREAUX: "Bureaux",
  IMMEUBLE: "Immeuble",
  PARKING: "Parking",
  CAVE: "Cave",
  LOFT: "Loft",
  ATELIER: "Atelier",
};

export function bienRegistre(view: PropertyView): BienRegistre {
  return {
    view,
    href: liens.fiche(view.reference),
    type:
      view.head === "Studio"
        ? "Studio"
        : (TYPES[view.propertyType] ?? view.head.split(" ")[0]),
    pieces: view.rooms,
    photos: photosFiche(view),
    apercu: photoAccrochage(view) ?? null,
  };
}

/** « 117 boulevard Voltaire » : le numéro ne se sépare pas de la voie. */
export const rue = agency.address.street.replace(/^(\d+\S*) /, "$1 ");
