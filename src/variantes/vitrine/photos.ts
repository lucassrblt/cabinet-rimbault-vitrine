import "server-only";
// Photos de la Vitrine, vérifiées côté serveur. Le site repose sur la photo :
// un fichier que le stockage ne sert plus (réponse 4xx à la source) ne doit
// jamais laisser un écran vide. Chaque adresse est testée une fois (HEAD,
// résultat gardé dix minutes) ; seules les réponses d'erreur franches
// retirent une photo. Un réseau lent ou coupé ne retire rien : le composant
// `Photo` prend alors le relais dans le navigateur.
import { cache } from "react";
import type { PropertyView } from "@/lib/property/view";
import { listViews, photosFiche } from "@/socle/donnees";
import type { Source } from "./Photo";

const DUREE_MS = 10 * 60 * 1000;
const DELAI_MS = 4000;
const memoire = new Map<string, { ok: boolean; jusqua: number }>();

async function repond(url: string): Promise<boolean> {
  const connu = memoire.get(url);
  if (connu && connu.jusqua > Date.now()) return connu.ok;
  let ok = true;
  try {
    const res = await fetch(url, {
      method: "HEAD",
      cache: "no-store",
      signal: AbortSignal.timeout(DELAI_MS),
    });
    ok = res.status < 400 || res.status >= 500;
  } catch {
    // Réseau indisponible : on ne sait pas, on garde la photo.
    ok = true;
  }
  memoire.set(url, { ok, jusqua: Date.now() + DUREE_MS });
  return ok;
}

/** Les photos d'un bien que le stockage sert vraiment, dans l'ordre de la fiche. */
export const photosVerifiees = cache(
  async (view: PropertyView): Promise<Source[]> => {
    const toutes = photosFiche(view);
    const oks = await Promise.all(toutes.map((p) => repond(p.url)));
    return toutes
      .filter((_, k) => oks[k])
      .map((p) => ({ src: p.url, alt: p.alt }));
  },
);

export type BienAccroche = { view: PropertyView; photos: Source[] };

/**
 * Les biens de la vitrine avec leurs photos vérifiées, ceux qui ont une
 * photo d'abord (ordre de l'API gardé à l'intérieur de chaque groupe) : la
 * vitrine ne s'ouvre jamais sur un cadre vide quand un bien a une photo.
 * `null` si l'API ne répond pas.
 */
export const vitrineAccrochee = cache(
  async (): Promise<BienAccroche[] | null> => {
    const views = await listViews();
    if (!views) return null;
    const biens = await Promise.all(
      views.map(async (view) => ({
        view,
        photos: await photosVerifiees(view),
      })),
    );
    return [
      ...biens.filter((b) => b.photos.length > 0),
      ...biens.filter((b) => b.photos.length === 0),
    ];
  },
);
