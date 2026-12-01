"use client";

// État de chargement des photos, partagé par toute la page (registre,
// aperçu, panneau, fiche) : une photo en échec (source injoignable, réponse
// invalide) est retirée de l'affichage au lieu de laisser un aplat crème.
// Clé : l'adresse d'origine de la photo (celle de l'API), pas l'adresse
// optimisée, pour que l'aperçu et la fiche partagent ce qu'ils ont appris.
import { useSyncExternalStore } from "react";

export type EtatPhoto = "ok" | "ko";

const etats = new Map<string, EtatPhoto>();
const abonnes = new Set<() => void>();
let version = 0;

function noter(url: string, etat: EtatPhoto) {
  if (etats.get(url) === etat) return;
  etats.set(url, etat);
  version += 1;
  for (const f of abonnes) f();
}

function abonner(f: () => void) {
  abonnes.add(f);
  return () => {
    abonnes.delete(f);
  };
}

const lireVersion = () => version;
const versionServeur = () => 0;

/** Lit l'état d'une photo : « ok », « ko », ou inconnu (pas encore chargée). */
export function useEtatPhotos(): (url: string) => EtatPhoto | undefined {
  // La version fait recomposer le composant à chaque nouvel état connu.
  useSyncExternalStore(abonner, lireVersion, versionServeur);
  return (url: string) => etats.get(url);
}

function lire(img: HTMLImageElement, url: string) {
  noter(url, img.naturalWidth > 0 ? "ok" : "ko");
}

/**
 * À étaler sur une <Image> : note le chargement ou l'échec. Le `ref` couvre
 * l'image déjà chargée (ou déjà en échec) avant l'hydratation, dont React
 * ne reçoit jamais l'événement. Une image en échec est masquée tout de
 * suite (pas d'icône d'image cassée), le temps que la liste se recompose.
 */
export function suivre(url: string) {
  return {
    ref: (img: HTMLImageElement | null) => {
      if (img?.complete && img.getAttribute("src")) {
        if (img.naturalWidth === 0) img.style.visibility = "hidden";
        lire(img, url);
      }
    },
    onLoad: (e: { currentTarget: HTMLImageElement }) =>
      lire(e.currentTarget, url),
    onError: (e: { currentTarget: HTMLImageElement }) => {
      e.currentTarget.style.visibility = "hidden";
      noter(url, "ko");
    },
  };
}
