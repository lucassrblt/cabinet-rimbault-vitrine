import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { pickReviews, typesetQuote } from "@/components/agency/reviewExcerpt";
import { agency, commitments } from "@/lib/agency";
import { getGoogleReviews } from "@/lib/reviews/google";
import { pageMetadata } from "@/lib/seo/metadata";
import { avisGoogle } from "@/socle/donnees";
import { DEROULE, ESTIMATION, VENDRE } from "@/socle/vendre";
import s from "@/variantes/galerie/base.module.css";
import c from "@/variantes/galerie/cabinet.module.css";

// Le cabinet : le seul mur grenat du site, lu comme le texte d'une salle
// d'exposition. La devanture en vraie couleur dans un passe-partout crème et
// son cartel ; le texte de salle (h1, une phrase serif : « Au 117 boulevard
// Voltaire depuis 2009 ») ; la méthode en une ligne (ses six étapes, le
// détail sur /vendre) ; le périmètre (engagement d'`agency.ts`) ; trois avis Google
// complets, le premier seul en serif, les deux autres en petit, la note en
// cartel ; les honoraires en lien. Rien n'est inventé :
// sans avis lisibles, la section n'affiche que la note et le lien Google.

export const metadata: Metadata = pageMetadata({
  title:
    "Le Cabinet Rimbault, agence immobilière indépendante à Asnières depuis 2009",
  description: `Installé au ${agency.address.street} à ${agency.address.city} depuis ${agency.since}, le ${agency.name} vend et loue des appartements et des maisons. Notre façon de travailler, nos avis et nos informations professionnelles.`,
  path: "/le-cabinet",
});

const i = (n: number) => ({ "--i": n }) as CSSProperties;

/** « 01 », « 02 »… */
/** Un avis cité d'un seul tenant : ses sauts de ligne deviennent des espaces. */
const unSeulParagraphe = (texte: string) =>
  texte.trim().replace(/\s*\n+\s*/g, " ");

const rang = (k: number) => String(k + 1).padStart(2, "0");

export default async function CabinetGalerie() {
  const [{ note, nombre }, google] = await Promise.all([
    avisGoogle(),
    getGoogleReviews(),
  ]);
  const avis = google ? pickReviews(google.reviews, 3) : [];
  const avisHref =
    google?.sourceUrl || agency.google.profileUrl || agency.google.href;
  // « Un périmètre que nous connaissons rue par rue. » (agency.ts)
  const perimetre = commitments[2];
  const { street, city } = agency.address;

  return (
    <div className={c.cab}>
      {/* La devanture, son cartel, le texte de salle */}
      <div className={`${s.w} ${s.g} ${c.accro}`} data-rv>
        <div className={`${c.cadre} ${s.fade}`}>
          <div className={`${s.ph} ${c.photo}`}>
            <Image
              src="/devanture.jpg"
              alt={`La devanture grenat du cabinet, ${street}`}
              fill
              sizes="(min-width: 900px) 28vw, 80vw"
              loading="eager"
            />
          </div>
        </div>
        <div className={`${s.cartel} ${c.cartel}`}>
          <span className={`${s.ti} ${s.up}`} style={i(2)}>
            La devanture
          </span>
          <span className={s.up} style={i(2)}>
            {street}, {city}
          </span>
          {/* Photographie provisoire : nouvelle prise de vue à prévoir
              (note de travail, non affichée). */}
        </div>
        <div className={c.texte}>
          <h1 className={s.up} style={i(1)}>
            Le cabinet
          </h1>
          <p className={`${c.phrase} ${s.up}`} style={i(2)}>
            Au {street} depuis {agency.since}.
          </p>
          <p className={s.up} style={i(3)}>
            Agent immobilier indépendant, nous ne présentons jamais plus d’une
            dizaine de biens à la fois. Chacun est visité, photographié et
            décrit par nous, et c’est encore nous qui ouvrons la porte le jour
            de la visite.
          </p>
        </div>
      </div>

      {/* La méthode, de l'estimation au notaire */}
      <section
        className={`${s.w} ${s.g} ${c.section}`}
        aria-labelledby="methode-t"
        data-rv
      >
        <div className={c.sectionT}>
          <h2 id="methode-t" className={s.up}>
            Notre méthode, de l’estimation au notaire
          </h2>
        </div>
        {/* Une ligne seulement : le détail des six étapes est sur /vendre
            (une page par rôle, aucun texte répété). */}
        <div className={c.perimetre}>
          <ol className={`${c.communes} ${c.etapesLigne} ${s.num} ${s.up}`}>
            {DEROULE.map((e, k) => (
              <li key={e.titre}>
                <span className={c.rang} aria-hidden>
                  {rang(k)}
                </span>{" "}
                {e.titre}
              </li>
            ))}
          </ol>
          <Link className={`${s.u} ${s.up}`} style={i(1)} href={VENDRE}>
            Le détail de chaque étape : vendre avec nous
          </Link>
        </div>
      </section>

      {/* Le périmètre */}
      <section
        className={`${s.w} ${s.g} ${c.section}`}
        aria-labelledby="perimetre-t"
        data-rv
      >
        <div className={c.sectionT}>
          <h2 id="perimetre-t" className={s.up}>
            Notre périmètre
          </h2>
        </div>
        <div className={c.perimetre}>
          <p className={`${c.perimetreT} ${s.up}`}>{perimetre.title}</p>
          <p className={s.up} style={i(1)}>
            {perimetre.text}
          </p>
          {agency.sector?.length ? (
            <ul className={`${c.communes} ${s.up}`} style={i(2)}>
              {agency.sector.map((commune) => (
                <li key={commune}>{commune}</li>
              ))}
            </ul>
          ) : null}
          <Link className={`${s.u} ${s.up}`} style={i(2)} href={ESTIMATION}>
            Faire estimer votre bien
          </Link>
        </div>
      </section>

      {/* Les avis : trois avis complets, la note en cartel */}
      <section
        className={`${s.w} ${s.g} ${c.section}`}
        aria-labelledby="avis-t"
        data-rv
      >
        <div className={c.sectionT}>
          <h2 id="avis-t" className={s.up}>
            Ce que disent nos clients
          </h2>
          <p
            className={`${s.cartel} ${s.num} ${c.noteCartel} ${s.up}`}
            style={i(1)}
          >
            <span className={c.note}>{note} sur 5</span>
            <span>
              Note moyenne sur Google,{" "}
              {new Intl.NumberFormat("fr-FR").format(nombre)} avis
            </span>
            <a className={s.u} href={avisHref} target="_blank" rel="noopener">
              Lire tous les avis sur Google
            </a>
          </p>
        </div>
        {avis.length ? (
          <ul className={c.avis}>
            {avis.map((r, k) => (
              <li key={r.id} className={s.up} style={i(k + 1)}>
                <figure>
                  <blockquote>
                    <p>« {typesetQuote(unSeulParagraphe(r.text))} »</p>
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
      </section>

      {/* Les honoraires, et venir au cabinet */}
      <section
        className={`${s.w} ${s.g} ${c.section} ${c.fin}`}
        aria-labelledby="honoraires-t"
        data-rv
      >
        <div className={c.sectionT}>
          <h2 id="honoraires-t" className={s.up}>
            Honoraires
          </h2>
        </div>
        <div className={c.perimetre}>
          <p className={s.up}>
            Nos honoraires de vente et de location sont publiés dans notre
            barème ; ceux de chaque bien sont indiqués sur sa fiche, à côté du
            prix.
          </p>
          <Link className={`${s.u} ${s.up}`} style={i(1)} href="/honoraires">
            Consulter le barème des honoraires
          </Link>
        </div>
        <div className={`${c.venir} ${s.num} ${s.up}`} style={i(2)}>
          <a className={c.tel} href={agency.phone.href}>
            {agency.phone.display}
          </a>
          <Link className={s.u} href="/contact">
            Nous écrire
          </Link>
        </div>
      </section>
    </div>
  );
}
