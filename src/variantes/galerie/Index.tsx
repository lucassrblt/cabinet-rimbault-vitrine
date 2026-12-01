// Index des biens, une ligne par bien : vignette, référence, type, lieu,
// surface, prix, puis « Visite ». La vue d'ensemble que l'accrochage
// sacrifie, en chiffres tabulaires et séparée par des filets. Sans tri ni
// filtre : le cabinet a une dizaine de biens au plus.
//
// Chaque ligne porte deux liens : la fiche (toute la ligne, vignette
// comprise) et la demande de visite. Utilisé par la salle des biens seule
// (« Liste des biens ») : l'accueil et la fiche restent des accrochages.
import Link from "next/link";
import type { ReactNode } from "react";
import { type PropertyView, referenceLabel } from "@/lib/property/view";
import { ficheHref, serifSpaces, titreCartel } from "@/socle/donnees";
import s from "./base.module.css";
import { PhotoBien } from "./Cartel";
import x from "./index.module.css";
import { visiteHref } from "./Visite";

export function Index({
  views,
  id,
  titre,
  pied,
  className,
}: {
  views: readonly PropertyView[];
  /** Identifiant de la section (ancre) ; le titre prend `${id}-t`. */
  id: string;
  titre: ReactNode;
  /** Ligne sous l'index (lien d'alerte, retour à la salle…). */
  pied?: ReactNode;
  className?: string;
}) {
  if (views.length === 0) return null;
  return (
    <section
      className={`${x.index} ${className ?? ""}`}
      id={id}
      aria-labelledby={`${id}-t`}
    >
      <div className={s.w}>
        <h2 id={`${id}-t`} className={x.titre}>
          {titre}
        </h2>
        <ul className={`${x.rows} ${s.num}`}>
          {views.map((v) => {
            const marque = [
              v.statusLabel,
              v.isExclusive ? "Exclusivité" : null,
            ].filter(Boolean);
            return (
              <li key={v.reference} className={x.li}>
                <Link className={x.row} href={ficheHref(v.reference)}>
                  <span className={x.vignette} aria-hidden>
                    <PhotoBien view={v} alt="" sizes="88px" />
                  </span>
                  <span className={x.cRef}>
                    <span className={s.sr}>
                      {referenceLabel(v.reference).replace(v.reference, "")}
                    </span>
                    {v.reference}
                  </span>
                  <span className={x.cType}>
                    {titreCartel(v)}
                    {marque.length ? <em>{marque.join(", ")}</em> : null}
                  </span>
                  <span className={x.cVille}>{v.city}</span>
                  <span className={x.cSurf}>{v.surfaceLabel}</span>
                  <span className={x.cPrix}>{serifSpaces(v.priceLabel)}</span>
                </Link>
                <Link
                  className={`${s.u} ${x.visite}`}
                  href={visiteHref(v.reference)}
                >
                  Visite
                  <span className={s.sr}>
                    {" "}
                    : demander une visite, {referenceLabel(v.reference)}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        {pied ? <div className={x.pied}>{pied}</div> : null}
      </div>
    </section>
  );
}
