// Les biens sans photographie en ligne (fichiers absents du stockage, voir
// photosEnLigne.ts), en fin de mur : chacun est accroché comme une pièce à
// part entière, son passe-partout crème (3:4) porte la première phrase de sa
// description et sa référence (`Passe`), le cartel complet dessous
// (référence, titre, lieu, mesures, prix, statut, demande de visite). Une
// pièce sur deux est décalée vers le bas (`--decal`) : la rangée reste un
// accrochage, pas une liste. Le titre du cartel est le lien vers la fiche,
// étiré sur toute la pièce.
//
// `vide` : le cartel vide (« Être prévenu ») prend la place suivante dans la
// même rangée, jamais seul sur sa ligne (il n'est ajouté que si la dernière
// rangée de quatre a une place libre).
import type { CSSProperties } from "react";
import { type PropertyView, referenceLabel } from "@/lib/property/view";
import { ficheHref, offreDe, offreVerbes, titreCartel } from "@/socle/donnees";
import s from "./base.module.css";
import { Cartel } from "./Cartel";
import { CartelVide } from "./CartelVide";
import { Passe } from "./Passe";
import p from "./sansphoto.module.css";

/** Pièces par rangée sur desktop. */
const PAR_RANGEE = 4;

export function SansPhoto({
  views,
  className,
  place,
  niveau = 3,
  entete = true,
  vide = false,
}: {
  /** Titre et note de la rangée ; sans, la rangée suit directement l'en-tête
   * de la section (accueil, quand aucun autre bien n'est accroché). */
  entete?: boolean;
  views: readonly PropertyView[];
  /** Niveau du titre de la rangée (2 sous le h1 de la salle, 3 sous un h2). */
  niveau?: 2 | 3;
  className?: string;
  /** Place dans la salle : rang du premier bien de la rangée et total. */
  place?: { depart: number; total: number };
  /** Le cartel vide en dernière pièce de la rangée, s'il y a la place. */
  vide?: boolean;
}) {
  if (views.length === 0) return null;
  const H = niveau === 2 ? "h2" : "h3";
  const titre = `Également ${offreVerbes(offreDe([...views]))}`;
  const avecVide = vide && views.length % PAR_RANGEE !== 0;
  return (
    <section
      className={`${p.rangee} ${className ?? ""}`}
      aria-labelledby={entete ? "sans-photo-t" : undefined}
      aria-label={entete ? undefined : titre}
      data-rv
    >
      {entete ? (
        <div className={`${s.g} ${p.tete}`}>
          <H id="sans-photo-t" className={`${p.titre} ${s.up}`}>
            {titre}
          </H>
          <p
            className={`${p.note} ${s.up}`}
            style={{ "--i": 1 } as CSSProperties}
          >
            {views.length > 1 ? "Ces biens n’ont" : "Ce bien n’a"} pas de
            photographie en ligne : demandez une visite, ou appelez en citant{" "}
            {views.length > 1 ? "leur" : "sa"} référence.
          </p>
        </div>
      ) : null}
      <ul className={`${s.g} ${p.liste} ${entete ? "" : p.seule}`}>
        {views.map((v, k) => (
          <li key={v.reference} className={p.piece} data-k={k}>
            <article
              className={`${s.oeuvre} ${p.oeuvre}`}
              aria-label={`${titreCartel(v)}, ${referenceLabel(v.reference)}`}
            >
              <Passe view={v} className={p.cadre} />
              <Cartel
                view={v}
                href={ficheHref(v.reference)}
                className={p.cartel}
                delay={k + 1}
                place={
                  place
                    ? { n: place.depart + k + 1, total: place.total }
                    : undefined
                }
              />
            </article>
          </li>
        ))}
        {avecVide ? (
          <li className={p.piece} data-k={views.length}>
            <CartelVide className={p.oeuvre} cadreClassName={p.cadre} />
          </li>
        ) : null}
      </ul>
    </section>
  );
}
