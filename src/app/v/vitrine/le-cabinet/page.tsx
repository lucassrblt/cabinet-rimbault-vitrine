import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { hoursLine } from "@/components/layout/typo";
import { agency, commitments } from "@/lib/agency";
import { avisVitrine } from "@/variantes/vitrine/avis";
import s from "@/variantes/vitrine/base.module.css";
import { liens } from "@/variantes/vitrine/liens";
import { Ouverture } from "@/variantes/vitrine/Ouverture";
import p from "@/variantes/vitrine/pages.module.css";
import { Titre } from "@/variantes/vitrine/Titre";

// Le cabinet, en peu de mots : la devanture en vraie couleur, deux phrases,
// puis les repères (avis Google, adresse, horaires, téléphone) et nos trois
// engagements tels qu'`agency.ts` les donne. Aucun avis inventé ni coupé
// (`avisVitrine`) : sans avis lisible en entier, la note seule. Aucune
// promesse qui ne soit dans `agency.ts`.

export const metadata: Metadata = {
  title: "Le cabinet",
  description: `Le ${agency.name}, agent immobilier indépendant au ${agency.address.street} à ${agency.address.city} depuis ${agency.since}.`,
};

const entier = new Intl.NumberFormat("fr-FR");

/** « 117 boulevard Voltaire » : le numéro ne quitte jamais sa voie. */
function nbsp(street: string): string {
  return street.replace(/^(\d+\S*) /, "$1\u00a0");
}

export default async function CabinetVitrine() {
  const { note, nombre, avis } = await avisVitrine();
  const { street, postalCode, city } = agency.address;

  return (
    <div className={`${s.w} ${p.page}`}>
      <div className={p.cabinet}>
        <figure className={p.devanture}>
          <div className={`${s.fixe} ${p.devanturePhoto}`}>
            <Image
              src="/devanture.jpg"
              alt={`La devanture grenat du cabinet, ${street}`}
              fill
              sizes="(min-width: 760px) 360px, 80vw"
              priority
            />
          </div>
          <figcaption className={s.rep}>La devanture, {street}</figcaption>
        </figure>
        <div className={p.cabinetTexte}>
          <Titre surtitre="Le cabinet">
            Depuis {agency.since}, le cabinet occupe la devanture grenat du{" "}
            {nbsp(street)}, à {city}.
          </Titre>
          <p className={p.texte}>
            Agent immobilier indépendant, à {city} et dans les communes
            voisines.
          </p>

          <dl className={`${p.faits} ${s.num}`}>
            <div>
              <dt>Avis Google</dt>
              <dd>
                <span className={p.fait}>{note} sur 5</span>
                <a
                  className={s.u}
                  href={agency.google.profileUrl ?? agency.google.href}
                  target="_blank"
                  rel="noopener"
                >
                  {entier.format(nombre)} avis sur Google
                </a>
              </dd>
            </div>
            <div>
              <dt>Adresse</dt>
              <dd>
                <address className={p.fait}>
                  {street}
                  <br />
                  {postalCode} {city}
                </address>
                <a className={s.u} href={agency.mapsDirections}>
                  Itinéraire
                </a>
              </dd>
            </div>
            <div>
              <dt>Horaires</dt>
              <dd>
                {agency.hoursConfirmed ? (
                  <ul className={p.horaires}>
                    {agency.hours.map((h) => (
                      <li key={h.days}>
                        <span>{h.days}</span> {hoursLine(h.time)}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span>À confirmer</span>
                )}
              </dd>
            </div>
            <div>
              <dt>Téléphone</dt>
              <dd>
                <a className={p.telGrand} href={agency.phone.href}>
                  {agency.phone.display}
                </a>
                <Ouverture className={p.petit} />
              </dd>
            </div>
          </dl>

          {avis ? (
            <figure className={p.avis}>
              <blockquote>
                <p>
                  «{"\u202f"}
                  {avis.citation}
                  {"\u202f"}»
                </p>
              </blockquote>
              <figcaption>
                {avis.authorName}, 5 sur 5 sur Google
                {avis.relativeTime ? `, ${avis.relativeTime}` : ""}
              </figcaption>
            </figure>
          ) : null}
        </div>
      </div>

      <section className={p.deroule} aria-labelledby="engagements-t">
        <h2 id="engagements-t" className={s.rep}>
          Notre façon de travailler
        </h2>
        <ol>
          {commitments.map((c) => (
            <li key={c.title}>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </li>
          ))}
        </ol>
        <p className={`${p.actions} ${p.deroulePied}`}>
          <Link className={s.u} href={liens.accueil}>
            Voir les biens en vitrine
          </Link>
          <Link className={s.u} href={liens.vendre}>
            Vendre avec nous
          </Link>
        </p>
      </section>
    </div>
  );
}
