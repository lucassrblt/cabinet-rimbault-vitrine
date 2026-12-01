import type { Metadata } from "next";
import Link from "next/link";
import { feeSchedule } from "@/content/honoraires";
import { agency } from "@/lib/agency";
import { DEROULE } from "@/socle/vendre";
import s from "@/variantes/registre/base.module.css";
import { liens } from "@/variantes/registre/donnees";
import pg from "@/variantes/registre/pages.module.css";

// Vendre : la page du vendeur, plus sobre que celle de l'acheteur. Le déroulé
// d'une vente en six lignes numérotées, nos honoraires, puis l'estimation.
// Textes du socle (`DEROULE`) et de la Galerie, sans fait nouveau.

export const metadata: Metadata = {
  title: "Vendre votre appartement ou votre maison",
};

export default function VendreRegistre() {
  return (
    <div className={`${s.w} ${pg.page}`}>
      <div className={pg.tetePage}>
        <p className={pg.surtitre}>Vendre avec nous</p>
        <h1 className={`${s.serif} ${pg.phrase}`}>
          Nous commençons toujours par une visite.
        </h1>
        <p className={pg.actionsLigne} style={{ marginTop: 12 }}>
          <Link className={s.btn} href={liens.estimation}>
            Faire estimer votre bien
          </Link>
          <a className={`${s.u} ${s.num}`} href={agency.phone.href}>
            {agency.phone.display}
          </a>
        </p>
      </div>

      <h2 className={`${s.cap} ${pg.blocTitre}`}>Comment se passe une vente</h2>
      <ol className={`${pg.deroule} ${s.num}`}>
        {DEROULE.map((etape, n) => (
          <li key={etape.titre}>
            <span className={pg.n}>{String(n + 1).padStart(2, "0")}</span>
            <b>{etape.titre}</b>
            <p>{etape.texte}</p>
          </li>
        ))}
      </ol>

      <h2 className={`${s.cap} ${pg.blocTitre}`}>Notre estimation</h2>
      <dl className={`${pg.tableFaits} ${pg.surDeroule}`}>
        <div>
          <dt>En ligne</dt>
          <dd>
            Nous ne donnons pas de prix en ligne : un prix sérieux demande de
            voir le bien.
          </dd>
        </div>
        <div>
          <dt>Pendant la visite</dt>
          <dd>
            Nous regardons ce qui fait sa valeur : la surface, l’étage,
            l’exposition, l’état, la copropriété et les ventes récentes du
            quartier.
          </dd>
        </div>
        <div>
          <dt>Nos honoraires</dt>
          <dd>
            <p>
              {feeSchedule
                ? feeSchedule.sale.summary
                : "Leur montant, toutes taxes comprises, est fixé dans le mandat que nous signons ensemble."}
            </p>
            <Link className={s.u} href={liens.honoraires}>
              Barème des honoraires
            </Link>
          </dd>
        </div>
      </dl>

      <p className={pg.actionsLigne}>
        <Link className={s.btn} href={liens.estimation}>
          Faire estimer votre bien
        </Link>
        <span>
          ou appelez le{" "}
          <a className={`${s.u} ${s.num}`} href={agency.phone.href}>
            {agency.phone.display}
          </a>
        </span>
      </p>
    </div>
  );
}
