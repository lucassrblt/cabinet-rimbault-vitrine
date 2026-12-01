// Pied de la Vitrine : l'enseigne du boulevard (le nom en capitales serif,
// la ligne italique), les coordonnées, les horaires, les adresses du site et
// les mentions réglementaires d'`agency.ts`. Une mention `null` (médiateur,
// e-mail) est masquée. Les pages légales sont communes, à la racine.
import Link from "next/link";
import { hoursLine } from "@/components/layout/typo";
import { agency } from "@/lib/agency";
import s from "./base.module.css";
import { liens } from "./liens";

export function Pied() {
  const { legal, address } = agency;
  return (
    <footer className={s.pied}>
      <div className={s.w}>
        <div className={s.enseigne}>
          <p className={s.enseigneNom}>{agency.name}</p>
          <p className={s.enseigneSous}>
            {agency.tagline}, depuis {agency.since}
          </p>
        </div>
        <div className={s.piedCols}>
          <div className={s.piedCol}>
            <h2 className={s.piedTitre}>Le cabinet</h2>
            <address className={s.piedCol}>
              <span>{address.street}</span>
              <span>
                {address.postalCode} {address.city}
              </span>
            </address>
            <a className={s.u} href={agency.mapsDirections}>
              Itinéraire
            </a>
          </div>
          <div className={s.piedCol}>
            <h2 className={s.piedTitre}>Nous joindre</h2>
            <a className={s.piedTel} href={agency.phone.href}>
              {agency.phone.display}
            </a>
            {agency.email ? (
              <a className={s.u} href={`mailto:${agency.email}`}>
                {agency.email}
              </a>
            ) : null}
            <Link className={s.u} href={liens.contact}>
              Nous écrire
            </Link>
          </div>
          <div className={s.piedCol}>
            <h2 className={s.piedTitre}>Horaires</h2>
            {agency.hoursConfirmed ? (
              <dl className={`${s.piedHoraires} ${s.num}`}>
                {agency.hours.map((h) => (
                  <div key={h.days} style={{ display: "contents" }}>
                    <dt>{h.days}</dt>
                    <dd>{hoursLine(h.time)}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <span>Horaires à confirmer</span>
            )}
          </div>
          <div className={s.piedCol}>
            <h2 className={s.piedTitre}>Le site</h2>
            <Link className={s.u} href={liens.biens}>
              Les biens en vitrine
            </Link>
            <Link className={s.u} href={liens.vendre}>
              Vendre avec nous
            </Link>
            <Link className={s.u} href={liens.honoraires}>
              Honoraires
            </Link>
            <Link className={s.u} href={liens.mentions}>
              Mentions légales
            </Link>
            <Link className={s.u} href={liens.confidentialite}>
              Confidentialité
            </Link>
          </div>
        </div>
        <p className={s.legal}>
          <span>{legal.card}</span>
          <span>{legal.company}</span>
          <span>{legal.guarantor}</span>
          {legal.mediator ? (
            <span>
              Médiateur de la consommation : {legal.mediator.name},{" "}
              {legal.mediator.address}
            </span>
          ) : null}
        </p>
      </div>
    </footer>
  );
}
