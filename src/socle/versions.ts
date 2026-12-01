// Les trois sites présentés au client (décision du 30/11/2026) : même marque
// (`marque.css`, `polices.ts`), même socle (données, formulaires, légal), mais
// une mise en page et des fonctionnalités propres à chacun. La Galerie reste
// le site en ligne, à la racine ; les deux autres vivent sous `/v/<slug>`,
// hors indexation, le temps que le client choisisse.

export type Version = {
  slug: "galerie" | "registre" | "vitrine";
  nom: string;
  /** Le parti pris, en une ligne (sélecteur, page d'attente). */
  parti: string;
  /** Racine des adresses du site : "" pour la Galerie, "/v/<slug>" sinon. */
  racine: string;
};

export const VERSIONS: readonly Version[] = [
  {
    slug: "galerie",
    nom: "La Galerie",
    parti:
      "Les biens accrochés comme des œuvres, beaucoup de vide, des cartels.",
    racine: "",
  },
  {
    slug: "registre",
    nom: "Le Registre",
    parti:
      "Tous les biens d'un coup d'œil, en index ; la fiche s'ouvre sans quitter la liste.",
    racine: "/v/registre",
  },
  {
    slug: "vitrine",
    nom: "La Vitrine",
    parti:
      "Un bien par écran, en grand, comme dans la vitrine du boulevard ; la demande de visite toujours à portée.",
    racine: "/v/vitrine",
  },
];

/** Version à laquelle appartient une adresse. */
export function versionDe(pathname: string): Version {
  return (
    VERSIONS.find((v) => v.racine && pathname.startsWith(v.racine)) ??
    VERSIONS[0]
  );
}

/**
 * Adresses d'un site. Les pages légales (honoraires, mentions, confidentialité)
 * sont communes : elles restent à la racine, quel que soit le site.
 */
export function liensDe(racine: string) {
  return {
    accueil: racine || "/",
    biens: `${racine}/biens`,
    fiche: (reference: string) =>
      `${racine}/biens/${encodeURIComponent(reference)}`,
    vendre: `${racine}/vendre`,
    estimation: `${racine}/vendre/estimation`,
    cabinet: `${racine}/le-cabinet`,
    contact: `${racine}/contact`,
    honoraires: "/honoraires",
    mentions: "/mentions-legales",
    confidentialite: "/confidentialite",
  };
}

export type Liens = ReturnType<typeof liensDe>;
