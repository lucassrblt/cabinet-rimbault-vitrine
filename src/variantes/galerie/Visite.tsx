// Le contact acheteur porté par le cartel : partout où un bien est montré, le
// cartel finit par la même paire, « Demander une visite » (le seul élément
// grenat du cartel) puis le numéro en clair. La demande part vers /contact
// avec la référence (`?ref=`) : le formulaire du socle cite alors le bien.
//
// - « grand » (ouverture de l'accueil, fiche) : bouton plein, puis « ou
//   appelez le 01 73 64 56 10 » et l'état d'ouverture du jour ;
// - « petit » (accrochage, salle des biens) : lien souligné, puis « ou
//   appeler » (tel:) atténué sur la même ligne (en dessous sous 768 px) :
//   le numéro en clair reste dans l'en-tête, la fiche et « Passez nous
//   voir », il n'est pas répété sous chaque bien.
import Link from "next/link";
import type { CSSProperties } from "react";
import { agency } from "@/lib/agency";
import { referenceLabel } from "@/lib/property/view";
import s from "./base.module.css";
import { EtatOuverture } from "./EtatOuverture";

export function visiteHref(reference: string): string {
  return `/contact?ref=${encodeURIComponent(reference)}`;
}

/** Être prévenu des prochains biens : objet « autre », message prérempli. */
export const ALERTE_HREF = "/contact?objet=autre&alerte=1";

export function Visite({
  reference,
  taille = "petit",
  className,
  style,
}: {
  reference: string;
  taille?: "grand" | "petit";
  className?: string;
  style?: CSSProperties;
}) {
  const ref = referenceLabel(reference).replace("Réf.", "réf.");
  if (taille === "grand") {
    return (
      <div
        className={`${s.visite} ${s.visiteG} ${s.num} ${className ?? ""}`}
        style={style}
      >
        <Link className={s.btn} href={visiteHref(reference)}>
          Demander une visite
        </Link>
        <p className={s.appeler}>
          ou appelez le{" "}
          <a className={s.telLien} href={agency.phone.href}>
            {agency.phone.display}
          </a>
        </p>
        <EtatOuverture />
      </div>
    );
  }
  return (
    <div className={`${s.visite} ${s.num} ${className ?? ""}`} style={style}>
      <Link className={s.u} href={visiteHref(reference)}>
        Demander une visite<span className={s.sr}>, {ref}</span>
      </Link>
      <a className={s.ouAppel} href={agency.phone.href}>
        ou appeler
        <span className={s.sr}> le cabinet, {agency.phone.display}</span>
      </a>
    </div>
  );
}
