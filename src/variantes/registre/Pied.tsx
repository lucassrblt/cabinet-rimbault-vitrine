// Pied du Registre : coordonnées, horaires, liens du site, puis les mentions
// réglementaires d'`agency.ts` et les pages légales communes (à la racine).
// Une mention `null` (médiateur, e-mail) est masquée.
import Link from "next/link";
import { agency } from "@/lib/agency";
import s from "./base.module.css";
import { liens, rue } from "./donnees";

export function Pied() {
  const { legal } = agency;
  return (
    <footer className={s.pied}>
      <div className={`${s.w} ${s.piedIn} ${s.num}`}>
        <div className={s.piedCol}>
          <h2 className={s.cap}>{agency.name}</h2>
          <address style={{ fontStyle: "normal" }}>
            {rue}
            <br />
            {agency.address.postalCode} {agency.address.city}
          </address>
          <span>Depuis {agency.since}</span>
          <a className={s.u} href={agency.mapsDirections}>
            Itinéraire
          </a>
        </div>
        <div className={s.piedCol}>
          <h2 className={s.cap}>Nous joindre</h2>
          <a className={s.u} href={agency.phone.href}>
            {agency.phone.display}
          </a>
          {agency.email ? (
            <a className={s.u} href={`mailto:${agency.email}`}>
              {agency.email}
            </a>
          ) : null}
          <dl className={s.heures}>
            {agency.hours.map((h) => (
              <div key={h.days} style={{ display: "contents" }}>
                <dt>{h.days}</dt>
                <dd>{h.time}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className={s.piedCol}>
          <h2 className={s.cap}>Le site</h2>
          <Link className={s.l} href={liens.biens}>
            Les biens
          </Link>
          <Link className={s.l} href={liens.contact}>
            Demander une visite
          </Link>
          <Link className={s.l} href={liens.vendre}>
            Vendre avec nous
          </Link>
          <Link className={s.l} href={liens.estimation}>
            Faire estimer votre bien
          </Link>
          <Link className={s.l} href={liens.cabinet}>
            Le cabinet
          </Link>
        </div>
        <div className={s.piedCol}>
          <h2 className={s.cap}>Informations</h2>
          <Link className={s.l} href={liens.honoraires}>
            Barème des honoraires
          </Link>
          <Link className={s.l} href={liens.mentions}>
            Mentions légales
          </Link>
          <Link className={s.l} href={liens.confidentialite}>
            Confidentialité
          </Link>
          {legal.mediator ? (
            <span>
              Médiateur de la consommation : {legal.mediator.name},{" "}
              {legal.mediator.address}
            </span>
          ) : null}
        </div>
        <p className={s.legal}>
          <span>{legal.card}</span>
          <span>{legal.company}</span>
          <span>{legal.guarantor}</span>
        </p>
      </div>
    </footer>
  );
}
