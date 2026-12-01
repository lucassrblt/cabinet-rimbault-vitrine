// Une ligne du registre, partagée par la liste (accueil, /biens) et par
// « Les autres biens » sous la page d'un bien : mêmes colonnes, mêmes
// en-têtes, même composition. Vignette (sous 1024 px), réf., bien et
// pièces, surface, ville, prix, repère.
import Image from "next/image";
import s from "./base.module.css";
import l from "./liste.module.css";
import { type EtatPhoto, suivre } from "./photo";
import type { BienRegistre } from "./types";

/** Exclusivité, Sous offre, et l'offre quand le registre mêle vente et location. */
export function reperes(b: BienRegistre, mixte: boolean): string[] {
  const out: string[] = [];
  if (b.view.isExclusive) out.push("Exclusivité");
  if (b.view.statusLabel) out.push(b.view.statusLabel);
  if (mixte) out.push(b.view.transaction === "LOCATION" ? "Location" : "Vente");
  return out;
}

/** Les repères de chaque bien, et s'il faut une colonne pour eux. */
export function reperesDe(biens: BienRegistre[]) {
  const mixte =
    biens.some((b) => b.view.transaction === "LOCATION") &&
    biens.some((b) => b.view.transaction !== "LOCATION");
  const marques = biens.map((b) => reperes(b, mixte));
  return { marques, avecRepere: marques.some((m) => m.length > 0) };
}

export function EnTetes({ avecRepere }: { avecRepere: boolean }) {
  return (
    <div className={`${l.ligne} ${l.entetes} ${s.cap}`} aria-hidden>
      <span className={l.cRef}>Réf.</span>
      <span className={l.desc}>
        <span className={l.cBien}>Bien</span>
        <span className={l.cPieces}>Pièces</span>
      </span>
      <span className={l.cSurface}>Surface</span>
      <span className={l.cVille}>Ville</span>
      <span className={l.cPrix}>Prix</span>
      {avecRepere ? <span className={l.cRepere}>Repère</span> : null}
    </div>
  );
}

/** Le contenu d'une ligne (à placer dans un lien `l.ligne`). */
export function ContenuLigne({
  bien: b,
  marques,
  avecRepere,
  etat,
}: {
  bien: BienRegistre;
  marques: string[];
  avecRepere: boolean;
  etat: (url: string) => EtatPhoto | undefined;
}) {
  const vignetteOk = b.apercu && etat(b.apercu.url) !== "ko";
  return (
    <>
      <span className={l.vignette} aria-hidden>
        {b.apercu && vignetteOk ? (
          <Image
            src={b.apercu.url}
            alt=""
            fill
            sizes="120px"
            {...suivre(b.apercu.url)}
          />
        ) : (
          <span className={l.vignetteVide}>
            Photos
            <br />
            sur demande
          </span>
        )}
      </span>
      <span className={l.cRef}>
        <span className={s.sr}>Réf. </span>
        {b.view.reference}
      </span>
      <span className={l.desc}>
        <span className={l.cBien}>{b.type}</span>
        {b.pieces ? (
          <span className={l.cPieces}>
            {b.pieces}
            <span className={l.unite}>
              {" "}
              {b.pieces > 1 ? "pièces" : "pièce"}
            </span>
            <span className={l.uniteCourte} aria-hidden>
              {" "}
              p.
            </span>
          </span>
        ) : (
          <span className={l.cPieces} />
        )}
      </span>
      <span className={l.cSurface}>{b.view.surfaceLabel ?? ""}</span>
      <span className={l.cVille}>{b.view.city ?? ""}</span>
      <span className={l.cPrix}>{b.view.priceLabel || ""}</span>
      {avecRepere ? (
        <span className={l.cRepere}>{marques.join(" · ")}</span>
      ) : null}
    </>
  );
}
