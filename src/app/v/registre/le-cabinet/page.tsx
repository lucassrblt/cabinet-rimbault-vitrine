import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { agency, commitments } from "@/lib/agency";
import { avisGoogle } from "@/socle/donnees";
import s from "@/variantes/registre/base.module.css";
import { liens, rue } from "@/variantes/registre/donnees";
import pg from "@/variantes/registre/pages.module.css";

// Le cabinet, en fiche : les faits en lignes (comme un bien du registre),
// trois engagements numérotés, la devanture en vraie couleur à droite.
// Tout vient d'`agency.ts` et de la note Google ; rien d'autre.

export const metadata: Metadata = {
  title: "Le cabinet, agence immobilière indépendante à Asnières depuis 2009",
};

export default async function CabinetRegistre() {
  const { note, nombre } = await avisGoogle();
  const source = agency.google.profileUrl ?? agency.google.href;
  const { legal } = agency;
  return (
    <div className={`${s.w} ${pg.page}`}>
      <div className={pg.tetePage}>
        <p className={pg.surtitre}>Le cabinet</p>
        <h1 className={`${s.serif} ${pg.phrase}`}>
          Agent immobilier indépendant, au {rue} depuis {agency.since}.
        </h1>
      </div>

      <div className={pg.cabinetPage}>
        <div>
          <dl className={`${pg.tableFaits} ${s.num}`}>
            <div>
              <dt>Depuis</dt>
              <dd>{agency.since}</dd>
            </div>
            <div>
              <dt>Ce que nous faisons</dt>
              <dd>
                <p>
                  Nous vendons et louons des appartements et des maisons, à{" "}
                  {agency.address.city} et dans les communes voisines.
                </p>
              </dd>
            </div>
            <div>
              <dt>Adresse</dt>
              <dd>
                <p>
                  {rue}, {agency.address.postalCode} {agency.address.city}
                </p>
                <a className={s.u} href={agency.mapsDirections}>
                  Itinéraire
                </a>
              </dd>
            </div>
            <div>
              <dt>Téléphone</dt>
              <dd>
                <a className={s.u} href={agency.phone.href}>
                  {agency.phone.display}
                </a>
              </dd>
            </div>
            {agency.email ? (
              <div>
                <dt>E-mail</dt>
                <dd>
                  <a className={s.u} href={`mailto:${agency.email}`}>
                    {agency.email}
                  </a>
                </dd>
              </div>
            ) : null}
            <div>
              <dt>Horaires</dt>
              <dd>
                {agency.hours.map((h) => (
                  <p key={h.days}>
                    {h.days}, {h.time}
                  </p>
                ))}
              </dd>
            </div>
            <div>
              <dt>Avis Google</dt>
              <dd>
                <p>
                  {note}/5, {nombre} avis
                </p>
                <a className={s.u} href={source} target="_blank" rel="noopener">
                  Lire les avis sur Google
                </a>
              </dd>
            </div>
            <div>
              <dt>Carte professionnelle</dt>
              <dd>
                {legal.cardNumber}, {legal.cardIssuer}
              </dd>
            </div>
            <div>
              <dt>Société</dt>
              <dd>{legal.company}</dd>
            </div>
            <div>
              <dt>Garantie</dt>
              <dd>{legal.guarantor}</dd>
            </div>
          </dl>

          <h2 className={`${s.cap} ${pg.sousTitre}`}>Notre façon de faire</h2>
          <ol className={pg.engagements}>
            {commitments.map((c) => (
              <li key={c.title}>
                <b>{c.title}</b>
                <p>{c.text}</p>
              </li>
            ))}
          </ol>

          <p className={pg.actionsLigne}>
            <Link className={s.btn} href={liens.biens}>
              Voir les biens du registre
            </Link>
            <Link className={s.u} href={liens.vendre}>
              Vendre avec nous
            </Link>
          </p>
        </div>

        <figure className={pg.devanture}>
          <div className={pg.devanturePhoto}>
            <Image
              src="/devanture.jpg"
              alt={`La devanture grenat du cabinet, ${rue}`}
              fill
              loading="eager"
              sizes="(min-width: 900px) 30vw, 420px"
            />
          </div>
          <figcaption className={pg.legende}>La devanture, {rue}.</figcaption>
        </figure>
      </div>
    </div>
  );
}
