import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { JsonLd } from "@/components/seo/JsonLd";
import { agency } from "@/lib/agency";
import { getProperties, getProperty } from "@/lib/api/properties";
import type { Property } from "@/lib/api/types";
import { excerpt } from "@/lib/property/description";
import { ordinal } from "@/lib/property/format";
import {
  composeTitle,
  type Fact,
  type PropertyView,
  pageTitle,
  referenceLabel,
  toPropertyView,
} from "@/lib/property/view";
import { realEstateListingJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { photosFiche, serifSpaces } from "@/socle/donnees";
import { BarreVisite } from "@/variantes/galerie/BarreVisite";
import s from "@/variantes/galerie/base.module.css";
import { Energie } from "@/variantes/galerie/Energie";
import { EtatOuverture } from "@/variantes/galerie/EtatOuverture";
import f from "@/variantes/galerie/fiche.module.css";
import { Galerie } from "@/variantes/galerie/Galerie";
import { biensAccroches, verifier } from "@/variantes/galerie/photosEnLigne";
import { Revele } from "@/variantes/galerie/Revele";
import {
  ALERTE_HREF,
  visiteHref as hrefVisite,
  Visite,
} from "@/variantes/galerie/Visite";
import { Voisins } from "@/variantes/galerie/Voisins";

// Fiche : la grande photo au mur, le cartel détaillé à côté (référence,
// titre, lieu, prix et honoraires tels que l'API les donne, l'essentiel,
// ancres Photos · Pièces · Énergie · Visite, demande de visite et numéro avec
// l'état d'ouverture). Sur desktop, le cartel reste à portée (collant) le long
// de la description, puis des pièces, surfaces et copropriété, et du DPE/GES :
// tout est visible sans manipulation (mentions légales comprises). Puis
// « Visiter ce bien », « Être prévenu » et trois autres biens accrochés en
// petit. Une barre basse (prix, visite, numéro) prend le relais du cartel
// quand on descend ; sur mobile, elle est toujours là.

type Props = { params: Promise<{ reference: string }> };

const i = (n: number) => ({ "--i": n }) as CSSProperties;

async function readReference(params: Props["params"]): Promise<string> {
  const { reference } = await params;
  try {
    return decodeURIComponent(reference);
  } catch {
    return reference;
  }
}

async function load(reference: string): Promise<Property | null | "erreur"> {
  try {
    return await getProperty(reference);
  } catch (error) {
    console.error(error);
    return "erreur";
  }
}

/** Fiches pré-rendues au build ; les biens publiés ensuite le sont à la demande. */
export async function generateStaticParams(): Promise<{ reference: string }[]> {
  try {
    const properties = await getProperties();
    return properties.map((p) => ({ reference: p.reference }));
  } catch {
    return [];
  }
}

/** Longueur visée de la meta description (affichage complet dans les moteurs). */
const META_MAX = 160;
/** En deçà, l'extrait serait trop maigre pour être utile : la phrase seule suffit. */
const META_MIN_EXCERPT = 40;

/**
 * Meta description unique (reprise de la refonte) : une phrase propre au bien
 * (« Appartement 3 pièces de 59,5 m² à Asnières-sur-Seine, 375 000 €. »),
 * puis l'extrait de la description.
 */
function metaDescription(view: PropertyView): string {
  const lead = `${pageTitle(view)}.`;
  const room = META_MAX - lead.length - 1;
  const text = room >= META_MIN_EXCERPT ? excerpt(view.paragraphs, room) : "";
  if (text) return `${lead} ${text}`;
  const offer =
    view.transaction === "LOCATION"
      ? "Proposé à la location"
      : "Proposé à la vente";
  return `${lead} ${offer} par le Cabinet Rimbault, référence ${view.reference}.`;
}

function listingType(view: PropertyView): "APPARTEMENT" | "MAISON" | "AUTRE" {
  if (view.propertyType === "APPARTEMENT" || view.propertyType === "LOFT") {
    return "APPARTEMENT";
  }
  if (view.propertyType === "MAISON" || view.propertyType === "VILLA") {
    return "MAISON";
  }
  return "AUTRE";
}

// Référence inconnue → « Page introuvable » (titre commun des 404) en noindex ; API en erreur →
// titre par défaut en noindex (règle du lot 0, reprise de la refonte).
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const property = await load(await readReference(params));
  if (property === "erreur") return { robots: { index: false, follow: false } };
  if (!property) {
    return {
      title: "Page introuvable",
      robots: { index: false, follow: false },
    };
  }
  const view = toPropertyView(property);
  const photo = view.images[0];
  return pageMetadata({
    title: pageTitle(view),
    description: metaDescription(view),
    path: view.href,
    image: photo ? { url: photo.url, alt: photo.alt } : undefined,
  });
}

/** Deux lignes du cartel : surface et énergie (le détail est dans « Pièces,
 * surfaces et copropriété », juste à gauche). */
function specsCartel(view: PropertyView): Fact[] {
  const out: Fact[] = [];
  if (view.surfaceLabel)
    out.push({ label: "Surface", value: view.surfaceLabel });
  const { dpe, ges } = view.energy;
  const energie = [
    dpe.grade ? `DPE ${dpe.grade}` : null,
    ges.grade ? `GES ${ges.grade}` : null,
  ].filter(Boolean);
  if (energie.length) out.push({ label: "Énergie", value: energie.join(", ") });
  return out;
}

/**
 * Sous-titre du cartel sans ce que le h1 dit déjà : « 3 pièces, terrasse,
 * parking et cave » sous « Appartement 3 pièces, 59,5 m² » devient
 * « Terrasse, parking et cave ». `null` s'il ne reste rien.
 */
function sousTitre(view: PropertyView): string | null {
  const st = view.subtitle;
  if (!st) return null;
  const m = st.match(/^(\d+\s+pièces?)(?:,\s*|\s+et\s+|$)/i);
  if (!m || !view.title.toLowerCase().includes(m[1].toLowerCase())) return st;
  const reste = st.slice(m[0].length).trim();
  return reste ? reste.charAt(0).toUpperCase() + reste.slice(1) : null;
}

function Specs({ items, className }: { items: Fact[]; className?: string }) {
  return (
    <dl className={`${f.specs} ${s.num} ${className ?? ""}`}>
      {items.map((x) => (
        <div key={x.label}>
          <dt>{x.label}</dt>
          <dd>{x.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default async function FicheGalerie({ params }: Props) {
  const reference = await readReference(params);
  const property = await load(reference);
  if (property === "erreur") {
    return (
      <div className={`${s.w} ${f.erreur}`}>
        <h1>Cette fiche est momentanément indisponible.</h1>
        <p>
          Réessayez dans un instant, ou appelez le cabinet au{" "}
          <a className={s.u} href={agency.phone.href}>
            {agency.phone.display}
          </a>
          .
        </p>
      </div>
    );
  }
  if (!property) notFound();

  // Photos vérifiées comme au mur : une photo absente du stockage n'est ni
  // montrée ni comptée (galerie, vignettes, données structurées).
  const view = await verifier(toPropertyView(property));
  // Ordre de la salle (photos en ligne d'abord) : « les biens suivants »
  // sont ceux qui suivent au mur, sans photo absente.
  const views = await biensAccroches();
  const rang = views?.findIndex((v) => v.reference === view.reference) ?? -1;
  const visite =
    view.transaction === "LOCATION" ? "Visiter ce logement" : "Visiter ce bien";

  const visiteHref = hrefVisite(view.reference);
  // Les trois biens qui suivent dans la salle (en boucle), pour continuer la
  // visite sans revenir en arrière.
  const autres = views
    ? [...views.slice(rang + 1), ...views.slice(0, Math.max(rang, 0))]
        .filter((v) => v.reference !== view.reference)
        .slice(0, 3)
    : [];
  const pieces = view.facts.length > 0 || view.copro.length > 0;
  // Sans photo en ligne : ni cadre vide, ni vignettes, ni ancre « Photos » ;
  // la description prend la place de la photo, à côté du cartel.
  const sansPhoto = view.images.length === 0;

  return (
    // Zone d'apparitions locale : la page est diffusée derrière loading.tsx.
    <div className={f.fiche} data-rv-local>
      <Revele />
      <div className={`${s.w} ${s.g} ${f.sub}`}>
        <Link className={s.u} href="/biens">
          Retour aux biens
        </Link>
        {views && rang >= 0 ? (
          <span className={s.num}>
            {ordinal(rang + 1)} bien sur {views.length}
          </span>
        ) : null}
      </div>

      <div
        id="photos"
        className={`${s.w} ${s.g} ${f.mur}`}
        data-sans-photo={sansPhoto || undefined}
        data-rv
      >
        {sansPhoto ? null : <Galerie images={photosFiche(view)} />}

        <div className={f.colonne}>
          <div className={`${f.cartelD} ${s.num}`}>
            <span className={`${f.ref} ${s.up}`} style={i(1)}>
              {referenceLabel(view.reference)}
              {view.isExclusive ? <em> En exclusivité</em> : null}
              {view.statusLabel ? <em> {view.statusLabel}</em> : null}
            </span>
            <h1 className={s.up} style={i(1)}>
              {view.title}
            </h1>
            {sousTitre(view) ? (
              <p className={`${f.sousTitre} ${s.up}`} style={i(1)}>
                {sousTitre(view)}
              </p>
            ) : null}
            {view.place ? (
              <p className={`${f.lieu} ${s.up}`} style={i(2)}>
                {view.place}
              </p>
            ) : null}
            {view.priceAmount ? (
              <div className={s.up} style={i(2)}>
                <p className={f.prix}>
                  {serifSpaces(view.priceAmount)}
                  {view.priceSuffix ? <small> {view.priceSuffix}</small> : null}
                </p>
                {view.feeLines.length ? (
                  <ul className={f.fees}>
                    {view.feeLines.map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
            <nav aria-label="Dans cette fiche" className={s.up} style={i(2)}>
              <ul className={f.ancres}>
                {sansPhoto ? null : (
                  <li>
                    <a href="#photos">Photos</a>
                  </li>
                )}
                {pieces ? (
                  <li>
                    <a href="#pieces">Pièces</a>
                  </li>
                ) : null}
                <li>
                  <a href="#energie">Énergie</a>
                </li>
                <li>
                  <a href="#visiter">Visite</a>
                </li>
              </ul>
            </nav>
            <Specs items={specsCartel(view)} className={s.up} />
            <div
              id="cartel-visite"
              className={`${f.ctas} ${s.up}`}
              style={i(4)}
            >
              <Visite reference={view.reference} taille="grand" />
            </div>
          </div>
        </div>

        {view.paragraphs.length || sansPhoto ? (
          <section
            id="description"
            className={`${f.bloc} ${f.description}`}
            aria-labelledby="description-t"
          >
            <div className={f.blocTete}>
              <h2 id="description-t" className={f.blocT}>
                Description
              </h2>
              {sansPhoto ? (
                <p className={f.surPlace}>
                  Pas de photographie en ligne : ce bien se découvre en visite.{" "}
                  <Link className={s.u} href={visiteHref}>
                    Demander une visite
                  </Link>
                </p>
              ) : null}
            </div>
            <div className={f.texte}>
              {view.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>
        ) : null}

        {pieces ? (
          <section
            id="pieces"
            className={`${f.bloc} ${f.pieces}`}
            aria-labelledby="pieces-t"
          >
            <h2 id="pieces-t" className={f.blocT}>
              Pièces, surfaces et copropriété
            </h2>
            <div className={f.caract}>
              {view.facts.length ? <Specs items={view.facts} /> : null}
              {view.copro.length ? (
                <>
                  <h3>Copropriété et charges</h3>
                  <Specs items={view.copro} />
                </>
              ) : null}
            </div>
          </section>
        ) : null}

        <Energie
          className={f.energieBloc}
          dpe={view.energy.dpe}
          ges={view.energy.ges}
          costs={view.energy.costs}
        />
      </div>

      <div className={f.suite}>
        <div id="visiter" className={`${s.w} ${s.g} ${f.contact}`}>
          <h2>{visite}</h2>
          <p>
            Nous le faisons visiter nous-mêmes, sur rendez-vous. Demandez une
            visite, appelez le cabinet ou passez au {agency.address.street}.
          </p>
          <div className={`${f.telBloc} ${s.num}`}>
            <Link className={s.btn} href={visiteHref}>
              Demander une visite
            </Link>
            <a className={s.telLien} href={agency.phone.href}>
              {agency.phone.display}
            </a>
            <EtatOuverture />
          </div>
        </div>
        <p className={`${s.w} ${f.alerte}`}>
          Ce bien ne vous convient pas ?{" "}
          <Link className={s.u} href={ALERTE_HREF}>
            Être prévenu des prochains biens
          </Link>
        </p>
      </div>

      {autres.length ? (
        <Voisins
          views={autres}
          total={views?.length ?? 0}
          className={f.autres}
        />
      ) : null}

      <BarreVisite
        href={visiteHref}
        cible="cartel-visite"
        reference={referenceLabel(view.reference)}
        titre={view.title}
        prix={serifSpaces(view.priceLabel)}
      />

      {view.price !== null ? (
        <JsonLd
          data={realEstateListingJsonLd({
            name: composeTitle(view, "phrase"),
            description: metaDescription(view),
            path: view.href,
            images: view.images.map((image) => image.url),
            price: view.price,
            transaction: view.transaction,
            available: view.status === "DISPONIBLE",
            propertyType: listingType(view),
            surface: view.surface,
            rooms: view.rooms,
            postalCode: view.postalCode,
            city: view.city,
            datePosted: view.createdAt,
          })}
        />
      ) : null}
    </div>
  );
}
