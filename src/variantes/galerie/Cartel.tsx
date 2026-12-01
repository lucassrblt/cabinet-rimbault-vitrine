// Cartel d'une œuvre (un bien) : référence, titre, lieu, mesures, prix,
// statut et exclusivité ; dans la salle, sa place (« 2 / 5 »). Seules les
// valeurs connues sont écrites.
//
// Avec `href`, le titre est le lien vers la fiche, étiré sur toute l'œuvre
// (photo comprise) : un seul lien par bien, et le contact du cartel
// (`Visite`, liens propres) reste cliquable au-dessus. Le cartel se termine
// alors par la demande de visite et le numéro.
import Link from "next/link";
import type { CSSProperties } from "react";
import { type PropertyView, referenceLabel } from "@/lib/property/view";
import {
  mesuresCartel,
  photosFiche,
  serifSpaces,
  titreCartel,
} from "@/socle/donnees";
import s from "./base.module.css";
import { Passe } from "./Passe";
import { PhotoMur } from "./PhotoMur";
import { Visite } from "./Visite";

export function Cartel({
  view,
  className,
  delay = 2,
  href,
  contact = true,
  place,
}: {
  view: PropertyView;
  className?: string;
  /** Rang de départ de la cascade d'apparition. */
  delay?: number;
  /** Fiche du bien : le titre devient le lien de toute l'œuvre. */
  href?: string;
  /** Demande de visite et numéro en pied de cartel. */
  contact?: boolean;
  /** Place dans la salle (« 2 / 5 »), pour s'y retrouver. */
  place?: { n: number; total: number };
}) {
  const mesures = mesuresCartel(view);
  const step = (k: number) => ({ "--i": delay + k }) as CSSProperties;
  const titre = titreCartel(view);
  return (
    <div className={`${s.cartel} ${s.num} ${className ?? ""}`}>
      <span className={`${s.ref} ${s.up}`} style={step(0)}>
        {place && place.total > 1 ? (
          <span className={s.place}>
            <span aria-hidden>
              {place.n} / {place.total}
            </span>
            <span className={s.sr}>
              Bien {place.n} sur {place.total},
            </span>
          </span>
        ) : null}
        {referenceLabel(view.reference)}
      </span>
      {href ? (
        <Link
          className={`${s.ti} ${s.etire} ${s.up}`}
          style={step(0)}
          href={href}
        >
          <span>{titre}</span>
        </Link>
      ) : (
        <span className={`${s.ti} ${s.up}`} style={step(0)}>
          <span>{titre}</span>
        </span>
      )}
      {view.place ? (
        <span className={s.up} style={step(1)}>
          {view.place}
        </span>
      ) : null}
      {mesures ? (
        <span className={s.up} style={step(1)}>
          {mesures}
        </span>
      ) : null}
      {view.priceLabel ? (
        <span className={`${s.px} ${s.up}`} style={step(2)}>
          {serifSpaces(view.priceLabel)}
        </span>
      ) : null}
      {view.statusLabel || view.isExclusive ? (
        <span className={`${s.marque} ${s.up}`} style={step(2)}>
          {[view.statusLabel, view.isExclusive ? "En exclusivité" : null]
            .filter(Boolean)
            .join(", ")}
        </span>
      ) : null}
      {contact ? (
        <Visite reference={view.reference} className={s.up} style={step(3)} />
      ) : null}
    </div>
  );
}

/** Photo au mur : voir PhotoMur (plafonnée à sa résolution, fondu à l’arrivée). */
export { PhotoMur as Photo } from "./PhotoMur";

/**
 * Photo d'un bien au mur : la photo d'accrochage, puis les autres du bien en
 * secours si elle ne se charge pas ; à défaut, le cadre vide et la référence.
 * Un bien sans photo en ligne prend le passe-partout (`Passe`).
 * `rang` : 0 pour la photo d'accrochage, 1 pour la suivante (seconde photo).
 */
export function PhotoBien({
  view,
  rang = 0,
  alt,
  sizes,
  className,
  eager,
}: {
  view: PropertyView;
  rang?: number;
  alt?: string;
  sizes: string;
  className?: string;
  eager?: boolean;
}) {
  const photos = photosFiche(view);
  // Sans photo en ligne : le passe-partout et sa phrase, jamais un cadre vide.
  if (photos.length === 0 && rang === 0)
    return <Passe view={view} className={className} />;
  const [une, ...suite] = photos.slice(rang);
  return (
    <PhotoMur
      className={className}
      src={une?.url}
      secours={suite}
      alt={alt ?? une?.alt ?? view.title}
      sizes={sizes}
      eager={eager}
      legende={rang === 0 ? referenceLabel(view.reference) : undefined}
    />
  );
}
