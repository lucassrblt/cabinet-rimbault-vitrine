import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { hoursLine } from "@/components/layout/typo";
import { agency } from "@/lib/agency";
import type { PropertyView } from "@/lib/property/view";
import {
  enLettres,
  majuscule,
  moisCourant,
  offreDe,
  offreVerbes,
  serifSpaces,
  villesPhrase,
} from "@/socle/donnees";
import { avisVitrine } from "@/variantes/vitrine/avis";
import { Barre } from "@/variantes/vitrine/Barre";
import s from "@/variantes/vitrine/base.module.css";
import { BoutonAlerte } from "@/variantes/vitrine/contact/Contacts";
import {
  bienVitrine,
  marqueDe,
  mesuresDe,
  phraseDe,
} from "@/variantes/vitrine/donnees";
import { ecranId, liens } from "@/variantes/vitrine/liens";
import { Ouverture } from "@/variantes/vitrine/Ouverture";
import { Photo, type Source } from "@/variantes/vitrine/Photo";
import { vitrineAccrochee } from "@/variantes/vitrine/photos";
import { SansPhoto } from "@/variantes/vitrine/SansPhoto";
import v from "@/variantes/vitrine/vitrine.module.css";

// Accueil de la Vitrine : comme devant la vitrine du boulevard, un bien par
// écran, en grand. La photo en vraie couleur à fond perdu (huit colonnes sur
// douze, du bord de la fenêtre, dessus sur mobile), le cartel court dans les
// quatre colonnes restantes, ancré en bas : la référence, le type, la
// surface, le lieu, le prix, une phrase tirée de l'annonce. Les biens dont
// une photo répond passent d'abord (`vitrineAccrochee`) ; un bien sans photo
// montre « Photos à venir », jamais un aplat muet. Le défilement natif sert
// de geste (molette, doigt, Page↓, flèches), aimanté sans contrainte
// (`proximity`) ; une seule navigation, dans la barre du bas : flèches,
// compteur, puis « Appeler » et « Demander une visite » sur le bien affiché.
// Après les biens : une bande basse « Prévenez-moi du prochain bien », puis
// le cabinet en un écran (avis, adresse, horaires, téléphone).

export const metadata: Metadata = {
  title: {
    absolute: "Cabinet Rimbault, biens à vendre à Asnières-sur-Seine",
  },
  description:
    "Les biens du Cabinet Rimbault, un par écran, comme dans la vitrine du 117 boulevard Voltaire à Asnières-sur-Seine. Demandez une visite ou appelez-nous.",
};

const entier = new Intl.NumberFormat("fr-FR");

export default async function AccueilVitrine() {
  const [accroches, google] = await Promise.all([
    vitrineAccrochee(),
    avisVitrine(),
  ]);
  const views = accroches?.map((b) => b.view) ?? null;
  const biens = views ?? [];
  const { street, postalCode, city } = agency.address;
  const offre = offreVerbes(offreDe(views));
  const villes = villesPhrase(biens);
  const n = biens.length;

  return (
    <div className={v.vitrine} data-vitrine-ecrans>
      {/* La barre vient en tête du contenu : fixe en bas de l'écran, elle est
          la première étape au clavier après « Aller au contenu ». */}
      {n > 0 ? (
        <Barre
          biens={(accroches ?? []).map((b) => bienVitrine(b.view, b.photos))}
          mode="accueil"
        />
      ) : null}
      {n > 0 ? (
        (accroches ?? []).map(({ view, photos }, k) => (
          <Ecran
            key={view.reference}
            view={view}
            photos={photos}
            rang={k}
            entete={
              k === 0 ? (
                <div className={v.ouverture}>
                  <h1 className={v.h1}>
                    En vitrine au {nbsp(street)}, {insecables(city)}
                  </h1>
                  <p className={v.h1Sous}>
                    {majuscule(enLettres(n))} {n > 1 ? "biens" : "bien"} {offre}
                    {villes ? <> {insecables(villes)}</> : null},{" "}
                    {moisCourant()}
                  </p>
                </div>
              ) : null
            }
          />
        ))
      ) : (
        <section
          className={`${v.ecran} ${v.premier}`}
          data-ecran
          data-relais
          aria-labelledby="vitrine-t"
        >
          <div className={v.grille}>
            <div className={v.vide} aria-hidden="true">
              <span>{agency.name}</span>
            </div>
            <div className={v.cartel}>
              <div className={v.ouverture}>
                <h1 id="vitrine-t" className={v.h1}>
                  En vitrine au {nbsp(street)}, {insecables(city)}
                </h1>
              </div>
              <div className={v.cartelBas}>
                <p className={v.phraseGrande}>
                  {views === null
                    ? "La liste des biens est momentanément indisponible."
                    : "La vitrine est vide en ce moment."}
                </p>
                <p className={v.texte}>
                  {views === null
                    ? "Appelez le cabinet : nous vous dirons ce qui est en vente."
                    : "Les prochains biens y seront exposés dès leur mise en vente."}
                </p>
                <div className={v.actions}>
                  <BoutonAlerte className={s.btn}>
                    Prévenez-moi du prochain bien
                  </BoutonAlerte>
                  <a
                    className={`${s.btn} ${s.contour} ${s.num}`}
                    href={agency.phone.href}
                  >
                    {agency.phone.display}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Le prochain bien : une bande basse, sans cadre. Un filet tient la
          place de la photo ; la phrase et l'action restent dans la colonne
          du cartel. La tuile numérotée ne vit que sur /biens. */}
      {n > 0 ? (
        <section
          id="prochain-bien"
          className={`${v.ecran} ${v.bande}`}
          data-ecran
          data-relais
          aria-labelledby="prochain-t"
        >
          <div className={v.grille}>
            <div className={v.filetLibre} aria-hidden="true" />
            <div className={v.cartel}>
              <div className={v.cartelBas}>
                <p className={s.rep}>Le prochain bien</p>
                <h2 id="prochain-t" className={v.phraseGrande}>
                  Le prochain bien sera exposé ici.
                </h2>
                <p className={v.texte}>
                  Dites-nous ce que vous cherchez : nous vous écrivons quand un
                  bien qui pourrait vous convenir entre en vitrine.
                </p>
                <div className={v.actions}>
                  <BoutonAlerte className={s.btn}>
                    Prévenez-moi du prochain bien
                  </BoutonAlerte>
                  <Link className={s.u} href={liens.biens}>
                    Revoir les {n > 1 ? `${enLettres(n)} biens` : "biens"} d’un
                    coup d’œil
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Le cabinet, en un écran */}
      <section
        id="cabinet"
        className={`${v.ecran} ${v.cabinet}`}
        data-ecran
        data-relais
        aria-labelledby="cabinet-t"
      >
        <div className={`${s.w} ${v.cabinetGrille}`}>
          <figure className={v.devanture}>
            <div className={`${s.fixe} ${v.devanturePhoto}`}>
              <Image
                src="/devanture.jpg"
                alt={`La devanture grenat du cabinet, ${street}`}
                fill
                sizes="(min-width: 760px) 300px, 60vw"
              />
            </div>
            <figcaption className={s.rep}>La devanture, {street}</figcaption>
          </figure>
          <div className={v.cabinetTexte}>
            <h2 id="cabinet-t" className={s.rep}>
              Le cabinet
            </h2>
            <p className={`${v.phraseGrande} ${v.phraseCabinet}`}>
              Agent immobilier indépendant, au {nbsp(street)} depuis
              {"\u00a0"}
              {agency.since}.
            </p>
            <dl className={`${v.faits} ${s.num}`}>
              <div>
                <dt>Avis Google</dt>
                <dd>
                  <span className={v.fait}>{google.note} sur 5</span>
                  <a
                    className={s.u}
                    href={agency.google.profileUrl ?? agency.google.href}
                    target="_blank"
                    rel="noopener"
                  >
                    {entier.format(google.nombre)} avis sur Google
                  </a>
                </dd>
              </div>
              <div>
                <dt>Adresse</dt>
                <dd>
                  <address className={v.fait}>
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
                    <ul className={v.horaires}>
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
                  <a className={v.telGrand} href={agency.phone.href}>
                    {agency.phone.display}
                  </a>
                  <Ouverture className={v.ouvert} />
                </dd>
              </div>
            </dl>
            {google.avis ? (
              <figure className={v.avis}>
                <blockquote>
                  <p>
                    «{"\u202f"}
                    {google.avis.citation}
                    {"\u202f"}»
                  </p>
                </blockquote>
                <figcaption>
                  {google.avis.authorName}, 5 sur 5 sur Google
                  {google.avis.relativeTime
                    ? `, ${google.avis.relativeTime}`
                    : ""}
                </figcaption>
              </figure>
            ) : null}
            <p className={v.liensCabinet}>
              <Link className={s.u} href={liens.cabinet}>
                Le cabinet
              </Link>
              <Link className={s.u} href={liens.vendre}>
                Vendre avec nous
              </Link>
              <Link className={s.u} href={liens.contact}>
                Nous écrire
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

/** « 117 boulevard Voltaire » : le numéro ne quitte jamais sa voie. */
function nbsp(street: string): string {
  return street.replace(/^(\d+\S*) /, "$1\u00a0");
}

/**
 * Les noms composés (« Asnières-sur-Seine », « Levallois-Perret ») ne se
 * coupent jamais à leurs traits d'union : chacun tient sur sa ligne.
 */
function insecables(texte: string): ReactNode {
  return texte.split(/(\S+-\S+)/).map((m, k) =>
    k % 2 ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: découpage fixe d'un texte
      <span key={k} className={v.insecable}>
        {m}
      </span>
    ) : (
      m
    ),
  );
}

/** Un bien, un écran : la photo à fond perdu, le cartel à côté, jamais dessus. */
function Ecran({
  view,
  photos,
  rang,
  entete,
}: {
  view: PropertyView;
  photos: Source[];
  rang: number;
  entete: ReactNode;
}) {
  const id = ecranId(view.reference);
  const fiche = liens.fiche(view.reference);
  const mesures = mesuresDe(view);
  const marque = marqueDe(view);
  const phrase = phraseDe(view);
  const premier = rang === 0;
  return (
    <section
      id={id}
      className={`${v.ecran} ${premier ? v.premier : ""}`}
      data-ecran
      data-bien={rang}
      data-vu={premier || undefined}
      aria-labelledby={`${id}-t`}
    >
      <div className={v.grille}>
        <Link href={fiche} className={v.cadre} tabIndex={-1} aria-hidden="true">
          <Photo
            sources={photos}
            sizes="(min-width: 760px) 67vw, 100vw"
            className={v.grande}
            eager={premier}
            decorative
            absente={
              <SansPhoto reference={view.reference} className={v.grande} />
            }
          />
        </Link>
        <div className={`${v.cartel} ${s.num}`}>
          {entete}
          <div className={v.cartelBas}>
            <p className={s.rep}>
              {view.reference ? <span>Réf. {view.reference}</span> : null}
              {marque ? <span className={v.marque}>{marque}</span> : null}
            </p>
            <h2 id={`${id}-t`} className={v.type}>
              <Link href={fiche}>{view.head}</Link>
            </h2>
            {mesures || view.place ? (
              <p className={v.mesures}>
                {insecables([mesures, view.place].filter(Boolean).join(", "))}
              </p>
            ) : null}
            {view.priceLabel ? (
              <p className={v.prix}>{serifSpaces(view.priceLabel)}</p>
            ) : null}
            {phrase ? <p className={v.phrase}>{phrase}</p> : null}
            <p className={v.suite}>
              <Link className={s.u} href={fiche}>
                Voir le bien<span className={s.sr}>, {view.title}</span>
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
