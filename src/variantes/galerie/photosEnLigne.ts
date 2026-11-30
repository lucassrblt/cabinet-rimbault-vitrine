// Photos réellement en ligne, vérifiées côté serveur avant l'accrochage.
//
// Une photo supprimée du stockage (fichier effacé dans le back-office) reste
// listée par l'API : le mur ouvrirait alors sur un cadre vide. Avant
// d'accrocher, chaque photo reçoit une requête HEAD (résultat gardé dix
// minutes) :
// - une photo qui répond 4xx est retirée du bien (jamais affichée, aucune
//   requête perdue côté navigateur) ;
// - une photo dont l'état est inconnu (réseau, délai, 5xx) est gardée : le
//   repli du navigateur (`PhotoMur`, photo suivante puis cadre vide) prend
//   le relais ;
// - les biens qui ont au moins une photo passent devant, dans l'ordre de la
//   salle ; les autres suivent, dans le même ordre, et ne sont accrochés
//   qu'en petit (voir l'accueil).
//
// Rien n'est inventé : on retire ce qui ne s'affiche pas, on n'ajoute rien.
// À remonter au socle (`photoAccrochage` dans src/socle/donnees.ts) pour les
// deux autres sites.
import "server-only";
import { cache } from "react";
import type { PropertyView } from "@/lib/property/view";
import { listViews } from "@/socle/donnees";

const DUREE_MS = 10 * 60 * 1000;
const DELAI_MS = 2500;

const memo = new Map<string, { ok: boolean; t: number }>();

async function repond(url: string): Promise<boolean> {
  const vu = memo.get(url);
  if (vu && Date.now() - vu.t < DUREE_MS) return vu.ok;
  let ok = true;
  let sur = false;
  try {
    const res = await fetch(url, {
      method: "HEAD",
      signal: AbortSignal.timeout(DELAI_MS),
      next: { revalidate: DUREE_MS / 1000 },
    });
    sur = res.status < 500;
    ok = res.ok || !sur;
  } catch {
    // état inconnu : la photo reste, le navigateur fera le repli
  }
  if (sur) memo.set(url, { ok, t: Date.now() });
  return ok;
}

/** Le bien sans ses photos absentes du stockage (fiche comprise). */
export async function verifier(view: PropertyView): Promise<PropertyView> {
  const etats = await Promise.all(view.images.map((img) => repond(img.url)));
  if (etats.every(Boolean)) return view;
  return { ...view, images: view.images.filter((_, k) => etats[k]) };
}

/** Le bien a-t-il une photo à accrocher ? */
export function aUnePhoto(view: PropertyView): boolean {
  return view.images.length > 0;
}

/**
 * Biens de la salle, photos vérifiées : ceux qui ont une photo d'abord (dans
 * l'ordre de la salle), puis les autres. `null` si l'API ne répond pas.
 * Mémoïsé pour la requête.
 */
export const biensAccroches = cache(
  async (): Promise<PropertyView[] | null> => {
    const views = await listViews();
    if (!views) return null;
    const verifies = await Promise.all(views.map(verifier));
    return [
      ...verifies.filter(aUnePhoto),
      ...verifies.filter((v) => !aUnePhoto(v)),
    ];
  },
);
