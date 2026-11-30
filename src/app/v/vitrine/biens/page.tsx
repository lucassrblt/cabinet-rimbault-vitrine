import type { Metadata } from "next";
import Link from "next/link";
import { referenceLabel } from "@/lib/property/view";
import {
  enLettres,
  majuscule,
  moisCourant,
  offreDe,
  offreVerbes,
  serifSpaces,
} from "@/socle/donnees";
import s from "@/variantes/vitrine/base.module.css";
import { BoutonAlerte } from "@/variantes/vitrine/contact/Contacts";
import { deuxChiffres, ecranId, liens } from "@/variantes/vitrine/liens";
import { Photo } from "@/variantes/vitrine/Photo";
import p from "@/variantes/vitrine/pages.module.css";
import { vitrineAccrochee } from "@/variantes/vitrine/photos";
import { SansPhoto } from "@/variantes/vitrine/SansPhoto";
import { Titre } from "@/variantes/vitrine/Titre";

// Les biens d'un coup d'œil : une planche contact, comme les tirages qu'on
// étale sur la table avant d'accrocher. Petites vignettes rapprochées : la
// référence, le type et la surface (sans la ville), le prix ; chacune mène
// à la fiche, « Voir en vitrine » à l'écran du bien sur l'accueil. Les biens avec photo d'abord ;
// un bien sans photo montre sa référence et « Photos à venir ». Au bout, la
// place libre (cadre fileté) : « Prévenez-moi du prochain bien ». Ni filtre
// ni tri : une dizaine de biens au plus.

export const metadata: Metadata = {
  title: "Les biens en vitrine",
  description:
    "Tous les biens du Cabinet Rimbault, à Asnières-sur-Seine et alentour, d’un coup d’œil.",
};

export default async function BiensVitrine() {
  const accroches = await vitrineAccrochee();
  const views = accroches?.map((b) => b.view) ?? null;
  const n = views?.length ?? 0;

  return (
    <div className={`${s.w} ${p.page}`}>
      <header className={p.tete}>
        <Titre surtitre="Les biens en vitrine">
          {views === null
            ? "La liste des biens est momentanément indisponible."
            : n
              ? `${majuscule(enLettres(n))} ${n > 1 ? "biens" : "bien"} ${offreVerbes(offreDe(views))}, ${moisCourant()}.`
              : "La vitrine est vide en ce moment."}
        </Titre>
        {n > 1 ? (
          <Link className={s.u} href={liens.accueil}>
            Les voir un par un, en grand
          </Link>
        ) : null}
      </header>

      <ol className={p.planche}>
        {(accroches ?? []).map(({ view: v, photos }, k) => (
          <li key={v.reference} className={`${p.bien} ${s.num}`}>
            <Link href={liens.fiche(v.reference)} className={p.vignette}>
              <Photo
                sources={photos}
                sizes="(min-width: 1100px) 22vw, (min-width: 760px) 30vw, 46vw"
                className={p.photo43}
                eager={k < 4}
                decorative
                absente={
                  <SansPhoto
                    reference={v.reference}
                    className={`${p.photo43} ${p.vignetteSans}`}
                  />
                }
              />
              <span className={s.rep}>
                {referenceLabel(v.reference)}
                <span className={s.sr}>,</span>
              </span>
              {v.title ? (
                <span className={p.vignetteType}>{v.title}</span>
              ) : null}
              {v.priceLabel ? (
                <span className={p.prix}>{serifSpaces(v.priceLabel)}</span>
              ) : null}
            </Link>
            <Link
              className={`${s.u} ${p.enVitrine}`}
              href={`${liens.accueil}#${ecranId(v.reference)}`}
            >
              Voir en vitrine<span className={s.sr}>, {v.title}</span>
            </Link>
          </li>
        ))}
        <li className={p.bien}>
          <div className={`${p.photo43} ${p.libre}`} aria-hidden="true">
            <span className={s.num}>{deuxChiffres(n + 1)}</span>
          </div>
          <p className={s.rep}>Le prochain bien</p>
          <BoutonAlerte className={`${s.u} ${p.enVitrine}`}>
            Prévenez-moi du prochain bien
          </BoutonAlerte>
        </li>
      </ol>
    </div>
  );
}
