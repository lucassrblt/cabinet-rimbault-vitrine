import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { agency } from "@/lib/agency";
import { getProperties, getProperty } from "@/lib/api/properties";
import type { Property } from "@/lib/api/types";
import { excerpt } from "@/lib/property/description";
import {
  type Fact,
  pageTitle,
  referenceLabel,
  toPropertyView,
} from "@/lib/property/view";
import { serifSpaces } from "@/socle/donnees";
import { Barre } from "@/variantes/vitrine/Barre";
import s from "@/variantes/vitrine/base.module.css";
import {
  BoutonAlerte,
  BoutonVisite,
} from "@/variantes/vitrine/contact/Contacts";
import { bienVitrine, marqueDe } from "@/variantes/vitrine/donnees";
import { Accrochage, PhotosBien } from "@/variantes/vitrine/fiche/Accrochage";
import { Energie } from "@/variantes/vitrine/fiche/Energie";
import f from "@/variantes/vitrine/fiche/fiche.module.css";
import { Partager } from "@/variantes/vitrine/fiche/Partager";
import { Planche } from "@/variantes/vitrine/fiche/Planche";
import { deuxChiffres, ecranId, liens } from "@/variantes/vitrine/liens";
import { Ouverture } from "@/variantes/vitrine/Ouverture";
import { Photo } from "@/variantes/vitrine/Photo";
import { photosVerifiees, vitrineAccrochee } from "@/variantes/vitrine/photos";
import { SansPhoto } from "@/variantes/vitrine/SansPhoto";

// Fiche de la Vitrine : elle prolonge la vitrine. Elle s'ouvre comme un
// écran de l'accueil : la première photo à fond perdu sur huit colonnes, de
// toute la hauteur que laissent l'en-tête et la barre, le cartel à droite
// (le fil en haut ; réf., titre, lieu, prix et honoraires ancrés en bas).
// Les photos suivantes viennent dessous, à la même largeur, le cartel reste
// à côté d'elles. Ensuite seulement les informations : le texte de l'annonce,
// la demande de visite, pièces et surfaces, copropriété, honoraires,
// performance énergétique (atteinte directement par le raccourci « DPE » de
// la barre). La barre du bas porte la demande de visite dès l'ouverture ;
// elle reprend le titre et le prix quand la bande de tête a quitté l'écran.

type Props = { params: Promise<{ reference: string }> };

async function lireReference(params: Props["params"]): Promise<string> {
  const { reference } = await params;
  try {
    return decodeURIComponent(reference);
  } catch {
    return reference;
  }
}

async function charger(reference: string): Promise<Property | null | "erreur"> {
  try {
    return await getProperty(reference);
  } catch (error) {
    console.error(error);
    return "erreur";
  }
}

export async function generateStaticParams(): Promise<{ reference: string }[]> {
  try {
    const properties = await getProperties();
    return properties.map((p) => ({ reference: p.reference }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const property = await charger(await lireReference(params));
  if (property === "erreur" || !property) return { title: "Page introuvable" };
  const view = toPropertyView(property);
  return {
    title: pageTitle(view),
    description: `${pageTitle(view)}. ${excerpt(view.paragraphs, 110)}`.trim(),
  };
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

export default async function FicheVitrine({ params }: Props) {
  const reference = await lireReference(params);
  const property = await charger(reference);
  if (property === "erreur") {
    return (
      <div className={`${s.w} ${f.erreur}`}>
        <h1>Cette fiche est momentanément indisponible.</h1>
        <p>
          Réessayez dans un instant, ou appelez le cabinet au{" "}
          <a className={`${s.u} ${s.num}`} href={agency.phone.href}>
            {agency.phone.display}
          </a>
          .
        </p>
      </div>
    );
  }
  if (!property) notFound();

  const view = toPropertyView(property);
  const [accroches, photos] = await Promise.all([
    vitrineAccrochee(),
    photosVerifiees(view),
  ]);
  const bien = bienVitrine(view, photos);
  const views = accroches?.map((b) => b.view) ?? [];
  const rang = views.findIndex((x) => x.reference === view.reference);
  const precedent = rang > 0 ? views[rang - 1] : null;
  const suivant = rang >= 0 && rang < views.length - 1 ? views[rang + 1] : null;
  const autres = (accroches ?? []).filter(
    (x) => x.view.reference !== view.reference,
  );
  const marque = marqueDe(view);
  const { dpe, ges, costs } = view.energy;
  const energie = [
    dpe.grade ? `DPE ${dpe.grade}` : null,
    ges.grade ? `GES ${ges.grade}` : null,
  ].filter(Boolean);
  const retour =
    rang >= 0 ? `${liens.accueil}#${ecranId(view.reference)}` : liens.accueil;

  return (
    <PhotosBien photos={photos}>
      <div className={f.fiche}>
        {/* Fixe en bas de l'écran ; en tête du contenu pour le clavier. */}
        <Barre biens={[bien]} mode="fiche" dpe={dpe.grade} />
        {/* 1. L'ouverture : la première photo à fond perdu, comme sur
            l'accueil, le cartel à côté, ancré en bas ; il reste à côté des
            photos suivantes, l'une sous l'autre, à la même largeur. */}
        <div className={f.vue}>
          <div className={`${f.cartel} ${s.num}`} data-cartel>
            <nav className={f.fil} aria-label="Dans la vitrine">
              <Link className={f.retour} href={retour}>
                <span aria-hidden="true">← </span>La vitrine
              </Link>
              {rang >= 0 && views.length > 1 ? (
                <span className={f.pas}>
                  {precedent ? (
                    <Link
                      href={liens.fiche(precedent.reference)}
                      aria-label={`Bien précédent : ${precedent.title}`}
                    >
                      ↑
                    </Link>
                  ) : (
                    <span aria-hidden="true" className={f.inactif}>
                      ↑
                    </span>
                  )}
                  <span className={f.compte}>
                    <b>{deuxChiffres(rang + 1)}</b> /{" "}
                    {deuxChiffres(views.length)}
                  </span>
                  {suivant ? (
                    <Link
                      href={liens.fiche(suivant.reference)}
                      aria-label={`Bien suivant : ${suivant.title}`}
                    >
                      ↓
                    </Link>
                  ) : (
                    <span aria-hidden="true" className={f.inactif}>
                      ↓
                    </span>
                  )}
                </span>
              ) : null}
              <span className={f.filFin}>
                <Planche titre={view.title} />
              </span>
            </nav>

            <div className={f.info}>
              <p className={s.rep}>
                {referenceLabel(view.reference)}
                {marque ? <span className={f.marque}>{marque}</span> : null}
              </p>
              <h1 id="fiche-t" className={f.titre}>
                {view.title}
              </h1>
              {view.place ? <p className={f.lieu}>{view.place}</p> : null}
              {view.priceAmount ? (
                <p className={f.prix}>
                  {serifSpaces(view.priceAmount)}
                  {view.priceSuffix ? <small> {view.priceSuffix}</small> : null}
                </p>
              ) : null}
              {view.priceAmount && view.feeLines.length ? (
                <ul className={f.honoraires}>
                  {view.feeLines.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>

          {/* 2. Les photos, en grand, l'une sous l'autre */}
          <section className={f.photos} aria-label="Photos du bien">
            <Accrochage reference={view.reference} />
          </section>
        </div>

        {/* 3. Les informations */}
        <section
          id="informations"
          className={f.infos}
          aria-labelledby="informations-t"
        >
          <div className={`${s.w} ${f.infosGrille}`}>
            <div className={f.texte}>
              <h2 id="informations-t" className={f.rubrique}>
                Le bien
              </h2>
              {view.paragraphs.length ? (
                view.paragraphs.map((p) => <p key={p}>{p}</p>)
              ) : (
                <p>{view.title}.</p>
              )}
            </div>
            <div className={f.colonne}>
              <div className={f.visite} data-relais>
                <div className={f.actions}>
                  <BoutonVisite bien={bien} className={s.btn} />
                  <a
                    className={`${s.btn} ${s.contour}`}
                    href={agency.phone.href}
                  >
                    <span className={s.sr}>Appeler le </span>
                    {agency.phone.display}
                  </a>
                </div>
                <Ouverture className={f.ouvert} />
                {energie.length ? (
                  <a className={`${s.u} ${f.dpe}`} href="#energie">
                    {energie.join(", ")}
                    <span className={s.sr}>
                      , voir la performance énergétique
                    </span>
                  </a>
                ) : null}
              </div>
              {view.facts.length ? (
                <section aria-labelledby="surfaces-t">
                  <h2 id="surfaces-t" className={f.rubrique}>
                    Pièces et surfaces
                  </h2>
                  <Specs items={view.facts} />
                </section>
              ) : null}
              {view.copro.length ? (
                <section aria-labelledby="copro-t">
                  <h2 id="copro-t" className={f.rubrique}>
                    Copropriété et charges
                  </h2>
                  <Specs items={view.copro} />
                </section>
              ) : null}
              <section aria-labelledby="honoraires-t">
                <h2 id="honoraires-t" className={f.rubrique}>
                  Prix et honoraires
                </h2>
                {view.priceLabel ? (
                  <p className={f.ligneInfo}>{view.priceLabel}</p>
                ) : null}
                {view.feeLines.map((l) => (
                  <p key={l} className={f.ligneInfo}>
                    {l}
                  </p>
                ))}
                <Link className={s.u} href={liens.honoraires}>
                  Notre barème d’honoraires
                </Link>
              </section>
            </div>
          </div>
          <div className={s.w}>
            <Energie dpe={dpe} ges={ges} costs={costs} />
          </div>
        </section>

        {/* 4. Le contact, au bon moment */}
        <section className={f.contact} aria-labelledby="contact-t" data-relais>
          <div className={`${s.w} ${f.contactGrille}`}>
            <div>
              <p className={s.rep}>{referenceLabel(view.reference)}</p>
              <h2 id="contact-t" className={f.contactT}>
                Nous faisons visiter ce bien nous-mêmes, sur rendez-vous.
              </h2>
            </div>
            <div className={f.contactActions}>
              <div className={f.actions}>
                <BoutonVisite bien={bien} className={s.btn} />
                <a className={`${s.btn} ${s.contour}`} href={agency.phone.href}>
                  <span className={s.sr}>Appeler le </span>
                  {agency.phone.display}
                </a>
              </div>
              <div className={f.liensSec}>
                <Partager titre={view.title} />
                <BoutonAlerte className={s.u}>
                  Prévenez-moi du prochain bien
                </BoutonAlerte>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Les autres biens de la vitrine */}
        {autres.length ? (
          <section className={f.autres} aria-labelledby="autres-t">
            <div className={s.w}>
              <h2 id="autres-t" className={f.rubrique}>
                Aussi en vitrine
              </h2>
              <ul className={f.autresListe}>
                {autres.map(({ view: x, photos: p }) => (
                  <li key={x.reference} className={s.num}>
                    <Link href={liens.fiche(x.reference)} className={f.autre}>
                      <Photo
                        sources={p}
                        sizes="(min-width: 760px) 22vw, 45vw"
                        className={f.autrePhoto}
                        decorative
                        absente={
                          <SansPhoto
                            reference={x.reference}
                            className={`${f.autrePhoto} ${f.autreSans}`}
                          />
                        }
                      />
                      <span className={s.rep}>
                        {referenceLabel(x.reference)}
                      </span>
                      <span className={f.autreTitre}>{x.title}</span>
                      {x.priceLabel ? (
                        <span className={f.autrePrix}>
                          {serifSpaces(x.priceLabel)}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}
      </div>
    </PhotosBien>
  );
}
