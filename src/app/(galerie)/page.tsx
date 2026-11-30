import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { pickReviews } from "@/components/agency/reviewExcerpt";
import { agency, commitments } from "@/lib/agency";
import { type PropertyView, referenceLabel } from "@/lib/property/view";
import { getGoogleReviews } from "@/lib/reviews/google";
import { pageMetadata } from "@/lib/seo/metadata";
import {
  enLettres,
  ficheHref,
  listViews,
  majuscule,
  mesuresCartel,
  moisCourant,
  serifSpaces,
  titreCartel,
} from "@/socle/donnees";
import a from "@/variantes/galerie/accueil.module.css";
import s from "@/variantes/galerie/base.module.css";
import { Cartel, PhotoBien } from "@/variantes/galerie/Cartel";
import { CartelVide } from "@/variantes/galerie/CartelVide";
import { EtatOuverture } from "@/variantes/galerie/EtatOuverture";
import { aUnePhoto, biensAccroches } from "@/variantes/galerie/photosEnLigne";
import { phraseDe } from "@/variantes/galerie/phrase";
import { SansPhoto } from "@/variantes/galerie/SansPhoto";
import { ALERTE_HREF, Visite } from "@/variantes/galerie/Visite";

// Accueil de la Galerie : l'acheteur d'abord, comme on entre dans une galerie
// (on voit d'abord ce qui est exposé, pas la façade).
// 1. l'ouverture : l'identité du cabinet en une phrase serif (h1), puis un
//    premier mur de deux biens à des hauteurs décalées : le premier bien de
//    la salle qui a une photo en ligne (`biensAccroches`) en grand (4:3), son cartel calé au bas de la photo, à hauteur d'œil, qui
//    se termine par « Demander une visite » et le numéro ; le suivant plus
//    petit (3:4), accroché plus bas ;
// 2. l'accrochage : les autres biens (dix en tout au plus) par paires
//    inégales, une grande œuvre (sa seconde photo en petit à côté, la
//    première phrase de sa description sous la photo un bien sur deux) et
//    une petite décalée vers le bas ; le cartel vide (« Être prévenu ») prend
//    la place d'une petite œuvre, là où il complète le rythme. Les biens sans
//    photo en ligne ferment le mur, chacun en pièce à part entière : un
//    passe-partout crème (3:4) avec la première phrase de sa description et
//    sa référence, son cartel dessous, une pièce sur deux décalée ; le cartel
//    vide en dernière pièce de leur rangée (`SansPhoto`) ;
// 3. ce que disent nos clients (mur poudré) ;
// 4. vendre avec nous (mur crème) : l'estimation en lien, après les biens ;
// 5. passez nous voir : la devanture (sa seule apparition), l'adresse, le
//    numéro et l'état d'ouverture du jour (les horaires sont au pied).
//
// Textes : repris du site existant sans changer les faits ; données de l'API
// et d'`agency.ts` seulement. Rien n'est inventé.

export const metadata: Metadata = pageMetadata({
  title:
    "Cabinet Rimbault, agence immobilière à Asnières-sur-Seine depuis 2009",
  description:
    "Vente et location d’appartements et de maisons à Asnières-sur-Seine. Un cabinet indépendant au 117 boulevard Voltaire, depuis 2009. Estimation sur rendez-vous.",
  path: "/",
  absoluteTitle: true,
});

const i = (n: number) => ({ "--i": n }) as CSSProperties;

/** Location : texte de `src/components/home/Services.tsx`. */
const LOCATION = {
  titre: "Location",
  texte:
    "Pour les propriétaires, nous estimons le loyer, trouvons le locataire et préparons le bail.",
} as const;

/** Au-delà, l'accueil renvoie à la salle des biens (le cabinet en a dix au plus). */
const MUR_MAX = 10;

/** Un avis cité d'un seul tenant : ses sauts de ligne deviennent des espaces. */
const unSeulParagraphe = (texte: string) =>
  texte.trim().replace(/\s*\n+\s*/g, " ");

const integer = new Intl.NumberFormat("fr-FR");

/** Une pièce du mur « autres biens » : un bien, ou le cartel vide. */
type Element = { bien: PropertyView } | { vide: true };

type Paire = {
  grande: Element | null;
  petite: Element | null;
  /** Grande œuvre à droite, petite à gauche. */
  miroir: boolean;
  /** Ordre du document : la petite d'abord quand elle est à gauche. */
  petiteDabord: boolean;
};

/**
 * Paires inégales : une grande, une petite décalée vers le bas, en miroir
 * d'une paire à l'autre. Le cartel vide est toujours une petite pièce.
 */
function paires(biens: readonly PropertyView[], avecVide = true): Paire[] {
  const items: Element[] = [
    ...biens.map((bien) => ({ bien })),
    ...(avecVide ? [{ vide: true as const }] : []),
  ];
  const out: Paire[] = [];
  for (let k = 0; k < items.length; k += 2) {
    const [x, y] = [items[k], items[k + 1] ?? null];
    const miroir = out.length % 2 === 1;
    let grande: Element | null;
    let petite: Element | null;
    if (!y) {
      // pièce seule : un bien en grand, le cartel vide en petit
      [grande, petite] = "vide" in x ? [null, x] : [x, null];
    } else if ("vide" in y) {
      [grande, petite] = [x, y];
    } else if ("bien" in x && !aUnePhoto(x.bien) && aUnePhoto(y.bien)) {
      // la grande place revient au bien qui a une photo
      [grande, petite] = [y, x];
    } else {
      [grande, petite] = miroir ? [y, x] : [x, y];
    }
    out.push({ grande, petite, miroir, petiteDabord: miroir });
  }
  return out;
}

export default async function AccueilGalerie() {
  const [views, salle, google] = await Promise.all([
    biensAccroches(),
    listViews(),
    getGoogleReviews(),
  ]);
  const note = google
    ? google.rating.toFixed(1).replace(".", ",")
    : agency.google.rating;
  const nombre = google?.totalCount ?? agency.google.count;
  const [une, ...suite] = google ? pickReviews(google.reviews, 3) : [];
  const [premier, ...metiers] = commitments;
  const avisHref =
    google?.sourceUrl || agency.google.profileUrl || agency.google.href;
  const n = views?.length ?? 0;
  // Au mur, les biens qui ont une photo en ligne ; les autres (un cadre vide
  // n'expose rien) sur la rangée de cartels « Également en vente ».
  const avecPhoto = views?.filter(aUnePhoto) ?? [];
  const [alaune, second, ...reste] = (
    avecPhoto.length ? avecPhoto : (views ?? [])
  ).slice(0, MUR_MAX);
  const sansPhoto = avecPhoto.length
    ? (views ?? [])
        .filter((v) => !aUnePhoto(v))
        .slice(0, Math.max(MUR_MAX - avecPhoto.length, 0))
    : [];
  const autres = reste.length + sansPhoto.length;
  const { street, postalCode, city } = agency.address;

  return (
    <div className={a.accueil}>
      {/* 1. L'ouverture : l'identité en une phrase, puis le premier mur */}
      <section
        className={`${s.w} ${a.ouverture}`}
        aria-labelledby="entree-t"
        data-rv
      >
        <div className={`${s.g} ${a.identite}`}>
          <h1 id="entree-t" className={s.up}>
            Agent immobilier indépendant, au {street} à{" "}
            <span className={a.insec}>{city}</span> depuis {agency.since}.
          </h1>
          <p className={`${a.note} ${s.num} ${s.up}`} style={i(1)}>
            <a href={avisHref} target="_blank" rel="noopener">
              Avis Google : {note} sur 5 ({integer.format(nombre)} avis)
            </a>
            {n > 0 ? (
              <Link className={s.u} href="/biens">
                {n > 1
                  ? `Les ${enLettres(n)} biens en vente`
                  : "Le bien en vente"}
              </Link>
            ) : null}
          </p>
        </div>

        {alaune ? (
          <div className={`${s.g} ${a.murOuv}`}>
            <AlaUne
              view={alaune}
              recent={salle?.[0]?.reference === alaune.reference}
            />
            {second ? (
              <article
                className={`${s.oeuvre} ${a.haute}`}
                aria-label={`${titreCartel(second)}, ${referenceLabel(second.reference)}`}
                data-rv
              >
                <PhotoBien
                  view={second}
                  className={a.hautePh}
                  sizes="(min-width: 900px) 24vw, 66vw"
                  eager
                />
                <Cartel
                  view={second}
                  href={ficheHref(second.reference)}
                  className={a.hauteCartel}
                />
              </article>
            ) : (
              <CartelVide className={a.haute} cadreClassName={a.videHaut} />
            )}
          </div>
        ) : (
          <div className={`${s.g} ${a.sansBien}`}>
            <div className={a.sansBienTexte}>
              <p className={`${a.phrase} ${s.up}`} style={i(1)}>
                {views === null
                  ? "La liste des biens est momentanément indisponible."
                  : "Aucun bien en vente en ce moment."}
              </p>
              <p className={`${a.sansBienSous} ${s.up}`} style={i(2)}>
                {views === null
                  ? "Appelez le cabinet, nous vous dirons ce qui est en vente."
                  : "Les prochains seront accrochés ici dès leur mise en vente."}
              </p>
              <div className={`${a.actions} ${s.up}`} style={i(3)}>
                <Link className={s.btn} href={ALERTE_HREF}>
                  Être prévenu des prochains biens
                </Link>
                <Link className={s.u} href="/biens">
                  Voir les biens
                </Link>
              </div>
              <p className={`${a.appelSeul} ${s.num} ${s.up}`} style={i(4)}>
                <a className={s.telLien} href={agency.phone.href}>
                  {agency.phone.display}
                </a>
                <EtatOuverture />
              </p>
            </div>
          </div>
        )}
      </section>

      {/* 2. L'accrochage : les autres biens, par paires inégales */}
      {second || sansPhoto.length ? (
        <section className={`${s.w} ${a.accrochage}`} aria-labelledby="mur-t">
          <div className={`${s.g} ${a.tete}`} data-rv>
            <div className={a.teteT}>
              <h2 id="mur-t" className={s.up}>
                {autres > 1
                  ? "Les autres biens"
                  : autres === 1
                    ? "L’autre bien"
                    : "Le prochain bien"}
              </h2>
              {autres ? (
                <p className={`${a.compte} ${s.num} ${s.up}`} style={i(1)}>
                  {majuscule(enLettres(autres))}{" "}
                  {autres > 1 ? "autres biens" : "autre bien"}, {moisCourant()}
                </p>
              ) : null}
            </div>
            <p className={`${a.teteTexte} ${s.up}`} style={i(1)}>
              Nous faisons visiter chaque bien nous-mêmes, sur rendez-vous.
              Demandez une visite depuis son cartel, ou appelez en citant sa
              référence.
            </p>
          </div>

          <div className={a.paires}>
            {paires(reste, sansPhoto.length === 0).map((p, k) => {
              const grande = p.grande ? (
                <Piece
                  key="g"
                  el={p.grande}
                  forme="grande"
                  miroir={p.miroir}
                  phrase={k % 2 === 0}
                />
              ) : null;
              const petite = p.petite ? (
                <Piece key="p" el={p.petite} forme="petite" miroir={p.miroir} />
              ) : null;
              return (
                <div
                  // biome-ignore lint/suspicious/noArrayIndexKey: les paires sont recalculées à chaque rendu, dans le même ordre
                  key={k}
                  className={`${s.g} ${a.paire}`}
                  data-miroir={p.miroir || undefined}
                >
                  {p.petiteDabord ? [petite, grande] : [grande, petite]}
                </div>
              );
            })}
          </div>

          {sansPhoto.length ? (
            <SansPhoto
              views={sansPhoto}
              entete={reste.length > 0}
              vide
              className={reste.length ? a.sansPhotoApres : a.sansPhoto}
            />
          ) : null}

          <p className={`${a.plus} ${s.num}`}>
            <Link className={s.u} href="/biens">
              {n > MUR_MAX
                ? `Voir les ${n} biens dans la salle`
                : "Toute la salle des biens"}
            </Link>
          </p>
        </section>
      ) : null}

      {/* 3. Ce que disent nos clients */}
      <section className={`${a.mur} ${a.poudre}`} aria-labelledby="avis-t">
        <div className={`${s.w} ${s.g} ${a.bloc}`} data-rv>
          <div className={a.blocT}>
            <h2 id="avis-t" className={s.up}>
              Ce que disent nos clients
            </h2>
            <p className={`${a.noteAvis} ${s.num} ${s.up}`} style={i(1)}>
              {note} sur 5, note moyenne de nos clients sur Google, sur{" "}
              {integer.format(nombre)} avis.
            </p>
          </div>
          {une ? (
            <figure className={`${a.une} ${s.up}`} style={i(1)}>
              <blockquote>
                <p>« {unSeulParagraphe(une.excerpt)} »</p>
              </blockquote>
              <figcaption className={s.num}>
                {une.authorName}, {une.rating} sur 5
                {une.relativeTime ? `, ${une.relativeTime}` : ""}
              </figcaption>
            </figure>
          ) : (
            <p
              className={`${a.une} ${a.uneNote} ${s.num} ${s.up}`}
              style={i(1)}
            >
              {note} sur 5
            </p>
          )}
          <div className={a.cote}>
            {suite.length > 0 ? (
              <ul className={a.avis}>
                {suite.map((r, k) => (
                  <li key={r.id} className={s.up} style={i(k + 2)}>
                    <figure>
                      <blockquote>
                        <p>« {unSeulParagraphe(r.excerpt)} »</p>
                      </blockquote>
                      <figcaption className={s.num}>
                        {r.authorName}, {r.rating} sur 5
                        {r.relativeTime ? `, ${r.relativeTime}` : ""}
                      </figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            ) : null}
            <div className={`${a.avisPied} ${s.up}`} style={i(4)}>
              {une ? (
                <p>
                  Extraits des avis que Google affiche en premier, cités sans
                  retouche et parfois abrégés […].
                </p>
              ) : null}
              <a className={s.u} href={avisHref}>
                Lire tous les avis sur Google
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Vendre avec nous : après les biens et les avis */}
      <section className={`${a.mur} ${a.creme}`} aria-labelledby="vendre-t">
        <div className={`${s.w} ${s.g} ${a.bloc}`} data-rv>
          <div className={a.vendreT}>
            <h2 id="vendre-t" className={s.up}>
              Vendre avec nous
            </h2>
            <p className={`${a.phrase} ${s.up}`} style={i(1)}>
              {premier.title}
            </p>
            <p className={`${a.vendreTexte} ${s.up}`} style={i(2)}>
              {premier.text}
            </p>
            <div className={`${a.actions} ${s.up}`} style={i(3)}>
              <Link className={s.u} href="/vendre/estimation">
                Faire estimer votre bien
              </Link>
              <Link className={s.u} href="/vendre">
                Vendre avec nous
              </Link>
            </div>
          </div>
          <ul className={a.metiers}>
            {metiers.map((c, k) => (
              <li key={c.title} className={s.up} style={i(k + 2)}>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </li>
            ))}
            <li className={s.up} style={i(4)}>
              <h3>{LOCATION.titre}</h3>
              <p>{LOCATION.texte}</p>
              <Link className={s.u} href="/contact">
                Nous écrire
              </Link>
            </li>
          </ul>
        </div>
      </section>

      {/* 5. Passez nous voir : la seule apparition de la devanture */}
      <section className={a.mur} aria-labelledby="venir-t">
        <div className={`${s.w} ${s.g} ${a.bloc} ${a.venir}`} data-rv>
          <figure className={a.devanture}>
            <div className={`${a.cadre} ${s.fade}`}>
              <div className={`${s.ph} ${a.photo}`}>
                <Image
                  src="/devanture.jpg"
                  alt={`La devanture grenat du cabinet, ${street}`}
                  fill
                  sizes="(min-width: 900px) 22vw, 60vw"
                />
              </div>
            </div>
            <figcaption className={`${s.cartel} ${a.devCartel}`}>
              <span className={s.up}>La devanture, {street}</span>
              {/* Photographie provisoire : nouvelle prise de vue à prévoir
                  (note de travail, non affichée). */}
            </figcaption>
          </figure>
          <div className={a.venirTexte}>
            <h2 id="venir-t" className={`${a.venirT} ${s.up}`}>
              Passez nous voir
            </h2>
            <div className={a.venirCols}>
              <address className={`${a.adresse} ${s.up}`} style={i(1)}>
                <span className={a.lab}>Adresse</span>
                {street}
                <br />
                {postalCode} {city}
                <a className={s.u} href={agency.mapsDirections}>
                  Itinéraire
                </a>
              </address>
              <div className={`${a.adresse} ${s.num} ${s.up}`} style={i(2)}>
                <span className={a.lab}>Téléphone</span>
                <a className={a.telGrand} href={agency.phone.href}>
                  {agency.phone.display}
                </a>
                <EtatOuverture />
                <Link className={s.u} href="/contact">
                  Nous écrire
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * Le bien le plus récent, en grand : la photo (4:3) et son cartel calé au bas
 * de la photo, qui finit par la demande de visite et le numéro.
 */
function AlaUne({
  view,
  recent,
}: {
  view: PropertyView;
  /** Premier bien de la salle : « Le plus récent » n'est écrit que s'il l'est. */
  recent: boolean;
}) {
  const mesures = mesuresCartel(view);
  const marque = [
    view.statusLabel,
    view.isExclusive ? "En exclusivité" : null,
  ].filter(Boolean);
  return (
    <article className={a.alaune} aria-labelledby="alaune-t">
      <Link
        href={ficheHref(view.reference)}
        className={a.alaunePh}
        tabIndex={-1}
        aria-hidden
      >
        <PhotoBien
          view={view}
          className={a.alaunePhoto}
          alt=""
          sizes="(min-width: 900px) 50vw, 100vw"
          eager
        />
      </Link>
      <div className={`${s.cartel} ${s.num} ${a.alauneCartel}`}>
        <span className={`${s.ref} ${s.up}`} style={i(1)}>
          {recent ? <span className={a.recent}>Le plus récent</span> : null}
          {referenceLabel(view.reference)}
        </span>
        <h2
          id="alaune-t"
          className={`${s.ti} ${a.alauneT} ${s.up}`}
          style={i(1)}
        >
          <Link href={ficheHref(view.reference)}>
            <span>{titreCartel(view)}</span>
          </Link>
        </h2>
        {view.place ? (
          <span className={s.up} style={i(2)}>
            {view.place}
          </span>
        ) : null}
        {mesures ? (
          <span className={s.up} style={i(2)}>
            {mesures}
          </span>
        ) : null}
        {view.priceLabel ? (
          <span className={`${a.alaunePrix} ${s.up}`} style={i(2)}>
            {serifSpaces(view.priceLabel)}
          </span>
        ) : null}
        {marque.length ? (
          <span className={`${s.marque} ${s.up}`} style={i(2)}>
            {marque.join(", ")}
          </span>
        ) : null}
        <Visite
          reference={view.reference}
          taille="grand"
          className={`${a.alauneVisite} ${s.up}`}
          style={i(3)}
        />
      </div>
    </article>
  );
}

/**
 * Une pièce du mur « autres biens ». La grande : photo 4:3, et dans la
 * colonne voisine sa seconde photo en petit (en haut) et le cartel (au bas
 * de la photo) ; un bien sur deux, la première phrase de sa description
 * sous la photo. La petite : photo 3:4 accrochée plus bas, cartel dessous.
 */
function Piece({
  el,
  forme,
  miroir,
  phrase = false,
}: {
  el: Element;
  forme: "grande" | "petite";
  miroir: boolean;
  phrase?: boolean;
}) {
  if ("vide" in el) {
    return (
      <CartelVide
        className={`${a.petite} ${a.videPiece}`}
        cadreClassName={a.videHaut}
      />
    );
  }
  const v = el.bien;
  const label = `${titreCartel(v)}, ${referenceLabel(v.reference)}`;
  // Sans photo en ligne, jamais en grand : une petite place, en vis-à-vis.
  const enPetit = forme === "petite" || !aUnePhoto(v);
  if (enPetit) {
    const vis = forme === "grande" ? a.petiteVis : "";
    return (
      <article
        className={`${s.oeuvre} ${a.petite} ${vis}`}
        aria-label={label}
        data-rv
      >
        <PhotoBien
          view={v}
          className={a.petitePh}
          sizes="(min-width: 900px) 22vw, 66vw"
        />
        <Cartel
          view={v}
          href={ficheHref(v.reference)}
          className={a.petiteCartel}
        />
      </article>
    );
  }
  const texte = phrase ? phraseDe(v) : null;
  const deux = v.images.length > 1;
  return (
    <article
      className={`${s.oeuvre} ${a.grande}`}
      aria-label={label}
      data-miroir={miroir || undefined}
      data-rv
    >
      <PhotoBien
        view={v}
        className={a.grandePh}
        sizes="(min-width: 900px) 48vw, 100vw"
      />
      <div className={a.grandeCol}>
        {deux ? (
          <PhotoBien
            view={v}
            rang={1}
            alt=""
            className={a.seconde}
            sizes="(min-width: 900px) 15vw, 30vw"
          />
        ) : null}
        <Cartel
          view={v}
          href={ficheHref(v.reference)}
          className={a.grandeCartel}
        />
      </div>
      {texte ? (
        <p className={`${a.grandePhrase} ${s.up}`} style={i(1)}>
          {texte}
        </p>
      ) : null}
    </article>
  );
}
