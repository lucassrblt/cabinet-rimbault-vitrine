import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { formatSurface } from "@/lib/property/format";
import { type PropertyView, referenceLabel } from "@/lib/property/view";
import { pageMetadata } from "@/lib/seo/metadata";
import {
  ficheHref,
  majuscule,
  moisCourant,
  type Offre,
  offreDe,
  offreVerbes,
  titreCartel,
  villesPhrase,
} from "@/socle/donnees";
import { accrocher, type Forme } from "@/variantes/galerie/accrochage";
import s from "@/variantes/galerie/base.module.css";
import b from "@/variantes/galerie/biens.module.css";
import { Cartel, PhotoBien } from "@/variantes/galerie/Cartel";
import { CartelVide } from "@/variantes/galerie/CartelVide";
import { Index } from "@/variantes/galerie/Index";
import { aUnePhoto, biensAccroches } from "@/variantes/galerie/photosEnLigne";
import { Revele } from "@/variantes/galerie/Revele";
import { SansPhoto } from "@/variantes/galerie/SansPhoto";

// Page Biens : la salle d'exposition. Les biens sont accrochés selon un motif
// de cinq positions qui se répète (voir accrochage.ts), ceux qui ont une
// photo en ligne d'abord (`biensAccroches`) : la salle n'ouvre jamais sur un
// cadre vide. Les biens sans photo suivent, chacun en pièce à part entière
// (passe-partout et phrase de sa description, `SansPhoto`). Chaque cartel se
// termine par la demande de visite et l'appel ; un cartel vide, dans la
// rangée des biens sans photo ou au bout de la salle, propose d'être prévenu. La liste des
// biens (tableau) n'apparaît qu'au-delà de huit biens : en deçà, le mur se
// parcourt d'un coup d'œil et la liste le répéterait.

/** Au-delà, la liste des biens ferme la salle. */
const LISTE_DES = 9;

// Titre, description et h1 suivent l'offre publiée (`offreDe`) : la location
// n'y figure que si au moins un bien en location est en ligne.
export async function generateMetadata(): Promise<Metadata> {
  const offre = offreDe(await biensAccroches());
  const marche =
    offre.vente && offre.location
      ? "à la vente et à la location"
      : offre.location
        ? "à la location"
        : "à la vente";
  return pageMetadata({
    title: `Nos biens ${offreVerbes(offre)} à Asnières-sur-Seine`,
    description: `Tous les appartements et maisons que nous proposons en ce moment ${marche}, à Asnières-sur-Seine et alentour.`,
    path: "/biens",
  });
}

/** « Biens en vente », « Biens en location », « Biens en vente et en location ». */
function titreSalle({ vente, location }: Offre): string {
  if (vente && location) return "Biens en vente et en location";
  return location ? "Biens en location" : "Biens en vente";
}

const i = (n: number) => ({ "--i": n }) as CSSProperties;

/** Largeur affichée de chaque forme, pour `sizes` de next/image. */
const SIZES: Record<Forme, string> = {
  grande: "(min-width: 900px) 62vw, 100vw",
  decalee: "(min-width: 900px) 40vw, 80vw",
  duo: "(min-width: 900px) 32vw, 70vw",
  centre: "(min-width: 900px) 48vw, 90vw",
};

function Oeuvre({
  view,
  className,
  sizes,
  rang,
  total,
}: {
  view: PropertyView;
  className: string;
  sizes: string;
  rang: number;
  total: number;
}) {
  // Un seul lien vers la fiche (le titre, étiré sur l'œuvre) ; la demande de
  // visite et le numéro terminent le cartel.
  return (
    <article
      className={`${s.oeuvre} ${b.oeuvre} ${className}`}
      aria-label={`${titreCartel(view)}, ${referenceLabel(view.reference)}`}
      data-m={rang % 5}
      data-sans-photo={view.images.length === 0 || undefined}
      data-rv
    >
      <PhotoBien
        view={view}
        className={b.ph}
        sizes={sizes}
        eager={rang === 0}
      />
      <Cartel
        view={view}
        href={ficheHref(view.reference)}
        className={b.cartel}
        place={{ n: rang + 1, total }}
      />
    </article>
  );
}

function intro(views: PropertyView[]): string {
  const surfaces = views
    .map((v) => v.surface)
    .filter((x): x is number => x !== null);
  const villes = villesPhrase(views);
  const parts: string[] = [];
  if (surfaces.length > 1) {
    const min = Math.min(...surfaces);
    const max = Math.max(...surfaces);
    if (min !== max)
      parts.push(`De ${formatSurface(min)} à ${formatSurface(max)}`);
  }
  if (villes) parts.push(villes);
  const lead = parts.length ? `${majuscule(parts.join(", "))}. ` : "";
  return `${lead}Nous faisons visiter chaque bien nous-mêmes, sur rendez-vous.`;
}

export default async function BiensGalerie() {
  const views = await biensAccroches();
  // Au mur, les biens qui ont une photo en ligne (ils sont en tête de
  // `biensAccroches`) ; les autres sur la rangée de cartels qui suit, sans
  // cadre vide. Si aucun bien n'a de photo, tous restent au mur.
  const avecPhoto = views?.filter(aUnePhoto) ?? [];
  const auMur = avecPhoto.length ? avecPhoto : (views ?? []);
  const sansPhoto = avecPhoto.length
    ? (views ?? []).filter((v) => !aUnePhoto(v))
    : [];
  const pieces = accrocher(auMur);
  const n = views?.length ?? 0;
  const offre = offreDe(views);

  return (
    // Zone d'apparitions locale : la page est diffusée derrière loading.tsx.
    <div className={b.salle} data-rv-local>
      <Revele />
      <div className={`${s.w} ${s.g} ${b.salleT}`} data-rv>
        <div className={b.titre}>
          <h1 className={s.up}>{titreSalle(offre)}</h1>
          <p className={`${b.compte} ${s.num} ${s.up}`}>
            {n === 0
              ? moisCourant()
              : `${n} ${n > 1 ? "biens" : "bien"}, ${moisCourant()}`}
          </p>
        </div>
        <p className={`${b.intro} ${s.up}`} style={i(1)}>
          {views === null
            ? "La liste des biens est momentanément indisponible. Appelez le cabinet, nous vous dirons ce qui est en vente."
            : n === 0
              ? "Aucun bien en vente en ce moment. Les prochains seront accrochés ici dès leur mise en vente."
              : intro(views)}
        </p>
        {n >= LISTE_DES ? (
          <a className={`${s.u} ${s.up} ${b.plan}`} style={i(2)} href="#liste">
            Liste des biens
          </a>
        ) : null}
      </div>

      <div className={`${s.w} ${b.mur}`}>
        {pieces.map((p) =>
          p.forme === "duo" ? (
            <div
              key={p.items[0].reference}
              className={`${s.g} ${b.piece} ${b.duo}`}
              data-miroir={p.miroir || undefined}
            >
              <Oeuvre
                view={p.items[0]}
                className={b.duoA}
                sizes={SIZES.duo}
                rang={p.rang}
                total={n}
              />
              <Oeuvre
                view={p.items[1]}
                className={b.duoB}
                sizes="(min-width: 900px) 24vw, 60vw"
                rang={p.rang + 1}
                total={n}
              />
            </div>
          ) : (
            <div
              key={p.items[0].reference}
              className={`${s.g} ${b.piece} ${b[p.forme]}`}
              data-miroir={p.miroir || undefined}
            >
              <Oeuvre
                view={p.items[0]}
                className={b.seule}
                sizes={SIZES[p.forme]}
                rang={p.rang}
                total={n}
              />
            </div>
          ),
        )}
      </div>

      {sansPhoto.length ? (
        <div className={`${s.w} ${b.sansPhoto}`}>
          <SansPhoto
            views={sansPhoto}
            niveau={2}
            vide
            place={{ depart: auMur.length, total: n }}
          />
        </div>
      ) : null}

      {/* Le cartel vide seul au bout de la salle, quand aucun bien sans photo
          ne lui fait une place dans sa rangée. */}
      {views !== null && sansPhoto.length === 0 ? (
        <div className={`${s.w} ${s.g} ${b.piece} ${b.videPiece}`}>
          <CartelVide className={b.vide} />
        </div>
      ) : null}

      {views && n >= LISTE_DES ? (
        <Index
          views={views}
          id="liste"
          titre="Liste des biens"
          className={b.liste}
        />
      ) : (
        <div className={b.finSalle} />
      )}
    </div>
  );
}
