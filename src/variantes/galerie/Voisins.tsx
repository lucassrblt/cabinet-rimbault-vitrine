// Pied de fiche : trois autres biens accrochés en petit, chacun sa photo et
// un cartel court (référence, titre, prix, demande de visite). La grammaire
// de la galerie jusqu'au bout de la fiche : de petites œuvres sur le mur, pas
// un tableau. Hauteurs décalées, formats différents (4:3, 3:4, 4:3). Un bien
// sans photo en ligne prend la même place, en passe-partout (`Passe` : la
// première phrase de sa description et sa référence) : une grille commune.
import Link from "next/link";
import type { CSSProperties } from "react";
import { type PropertyView, referenceLabel } from "@/lib/property/view";
import { ficheHref, serifSpaces, titreCartel } from "@/socle/donnees";
import s from "./base.module.css";
import { PhotoBien } from "./Cartel";
import { visiteHref } from "./Visite";
import v from "./voisins.module.css";

export function Voisins({
  views,
  total,
  className,
}: {
  views: readonly PropertyView[];
  /** Nombre de biens de la salle, pour le lien de retour. */
  total: number;
  className?: string;
}) {
  if (views.length === 0) return null;
  return (
    <section
      className={`${s.w} ${v.voisins} ${className ?? ""}`}
      aria-labelledby="voisins-t"
      data-rv
    >
      <div className={v.tete}>
        <h2 id="voisins-t" className={s.up}>
          {views.length > 1 ? "Les biens suivants" : "Le bien suivant"}
        </h2>
        <Link className={`${s.u} ${s.up}`} href="/biens">
          Toute la salle des biens{total > 1 ? ` (${total})` : ""}
        </Link>
      </div>
      <ul className={`${s.g} ${v.mur}`}>
        {views.map((b, k) => (
          <li
            key={b.reference}
            className={`${s.oeuvre} ${v.oeuvre}`}
            data-k={k}
            style={{ "--i": k } as CSSProperties}
          >
            <PhotoBien
              view={b}
              className={v.ph}
              sizes="(min-width: 900px) 24vw, 60vw"
              alt=""
            />
            <div className={`${s.cartel} ${s.num} ${v.cartel}`}>
              <span className={`${s.ref} ${s.up}`}>
                {referenceLabel(b.reference)}
              </span>
              <Link
                className={`${s.ti} ${s.etire} ${s.up}`}
                href={ficheHref(b.reference)}
              >
                <span>{titreCartel(b)}</span>
              </Link>
              {b.priceLabel ? (
                <span className={`${s.px} ${s.up}`}>
                  {serifSpaces(b.priceLabel)}
                </span>
              ) : null}
              <Link
                className={`${s.u} ${s.up} ${v.visite}`}
                href={visiteHref(b.reference)}
              >
                Demander une visite
                <span className={s.sr}>, {referenceLabel(b.reference)}</span>
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
