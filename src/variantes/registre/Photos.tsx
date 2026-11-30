"use client";

// Photos d'un bien, en vraie couleur : une grande image, le compteur « 2 / 8 »,
// précédente et suivante, et la planche des vignettes. Rien ne bouge seul :
// l'image change au clic (sur elle, sur une flèche ou sur une vignette), par
// un fondu enchaîné de 300 ms. Aucun zoom, aucun voile.
// L'image entière est montrée (ni recadrage ni filtre), posée sur la crème.
// Une photo qui ne charge pas est retirée de la liste (et du compteur) ;
// s'il n'en reste aucune, le bloc disparaît (la fiche le dit dans « Le bien »).
import Image from "next/image";
import { useState } from "react";
import type { PropertyImageView } from "@/lib/property/view";
import s from "./base.module.css";
import f from "./fiche.module.css";
import { suivre, useEtatPhotos } from "./photo";

export function Photos({
  photos: toutes,
  priorite = false,
  sizes,
}: {
  photos: PropertyImageView[];
  priorite?: boolean;
  sizes: string;
}) {
  const etat = useEtatPhotos();
  const photos = toutes.filter((p) => etat(p.url) !== "ko");
  const [choisie, setChoisie] = useState<string | null>(null);
  const [avantUrl, setAvantUrl] = useState<string | null>(null);
  const total = photos.length;
  // Sans aucune photo chargeable, la fiche affiche « Photos sur demande »
  // dans la section « Le bien » (voir Fiche).
  if (total === 0) return null;

  // La photo affichée est suivie par son adresse : si une photo précédente
  // sort de la liste, l'affichage ne saute pas.
  const trouvee = photos.findIndex((p) => p.url === choisie);
  const n = trouvee >= 0 ? trouvee : 0;
  const avant = photos.findIndex((p) => p.url === avantUrl);
  const setAvant = (k: number | null) =>
    setAvantUrl(k === null ? null : photos[k].url);
  const setN = (k: number) => setChoisie(photos[k].url);

  const aller = (k: number) => {
    const next = (k + total) % total;
    if (next === n) return;
    setAvant(n);
    setN(next);
  };

  const photo = photos[n];
  const precedente = avant >= 0 ? photos[avant] : null;

  return (
    <div className={f.photos}>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: les flèches du clavier passent par les boutons ; le clic sur l'image est un raccourci. */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: idem, les boutons « Précédente » et « Suivante » portent l'action au clavier. */}
      <div
        className={f.scene}
        onClick={total > 1 ? () => aller(n + 1) : undefined}
        data-cliquable={total > 1 || undefined}
      >
        {precedente ? (
          <Image
            key={`a-${precedente.url}`}
            className={f.image}
            src={precedente.url}
            alt=""
            fill
            sizes={sizes}
            {...suivre(precedente.url)}
          />
        ) : null}
        <Image
          key={photo.url}
          className={`${f.image} ${precedente ? f.fondu : ""}`}
          src={photo.url}
          alt={photo.alt}
          fill
          sizes={sizes}
          priority={priorite && n === 0}
          onAnimationEnd={() => setAvant(null)}
          {...suivre(photo.url)}
        />
      </div>
      <div className={f.photosBarre}>
        <p className={`${f.compteur} ${s.num}`} aria-live="polite">
          <span className={s.sr}>Photo </span>
          {n + 1}
          <span aria-hidden> / </span>
          <span className={s.sr}> sur </span>
          {total}
        </p>
        {total > 1 ? (
          <div className={f.fleches}>
            <button
              type="button"
              className={f.fleche}
              onClick={() => aller(n - 1)}
              aria-label="Photo précédente"
            >
              <span aria-hidden>←</span>
            </button>
            <button
              type="button"
              className={f.fleche}
              onClick={() => aller(n + 1)}
              aria-label="Photo suivante"
            >
              <span aria-hidden>→</span>
            </button>
          </div>
        ) : null}
      </div>
      {total > 1 ? (
        <ul className={f.vignettes} aria-label="Toutes les photos">
          {photos.map((p, k) => (
            <li key={p.url}>
              <button
                type="button"
                className={f.vignette}
                aria-current={k === n || undefined}
                aria-label={`Afficher la photo ${k + 1} sur ${total}`}
                onClick={() => aller(k)}
              >
                <Image
                  src={p.url}
                  alt=""
                  fill
                  sizes="96px"
                  {...suivre(p.url)}
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
