"use client";

// Photo d'un bien, en vraie couleur : aucun filtre, rien posé dessus. Au plus
// un fondu à l'arrivée (avec JavaScript seulement, `data-js` sur le site).
// Si un fichier ne répond pas (photo retirée du stockage), la suivante du
// bien prend sa place : jamais de cadre vide quand une autre photo existe.
//
// - `cadre` : la photo remplit son cadre (accueil, ouverture de la fiche) ;
// - `naturelle` : la photo garde ses proportions, plafonnée par la CSS
//   (photos de la fiche, une par écran).
//
// Sans photo du tout (aucune source, ou toutes en échec) : `absente` prend la
// place du cadre (l'état « Photos à venir »), jamais un aplat muet ; `onEchec`
// prévient le parent (la fiche retire la photo de sa suite).
import Image from "next/image";
import { type ReactNode, useState } from "react";
import s from "./base.module.css";

export type Source = { src: string; alt: string };

export function Photo({
  sources,
  sizes,
  className,
  eager = false,
  forme = "cadre",
  decorative = false,
  absente = null,
  onEchec,
}: {
  /** La photo voulue, puis ses remplaçantes dans l'ordre. */
  sources: readonly Source[];
  sizes: string;
  className?: string;
  eager?: boolean;
  forme?: "cadre" | "naturelle";
  /** Doublon d'un lien textuel voisin : alt vide. */
  decorative?: boolean;
  /** Ce qui remplace le cadre quand aucune photo ne charge. */
  absente?: ReactNode;
  onEchec?: () => void;
}) {
  const [rang, setRang] = useState(0);
  const [pret, setPret] = useState(false);
  const [perdue, setPerdue] = useState(false);
  const source = sources[rang];

  const echec = () => {
    if (rang < sources.length - 1) {
      setPret(false);
      setRang(rang + 1);
    } else if (!perdue) {
      setPerdue(true);
      onEchec?.();
    }
  };

  // Une image en erreur avant l'hydratation n'appelle plus `onError` : on la
  // reconnaît à son état (chargement fini, aucune dimension).
  const verifier = (img: HTMLImageElement | null) => {
    if (!img || !img.complete) return;
    if (img.naturalWidth === 0) echec();
    else if (!pret) setPret(true);
  };

  if ((!source || perdue) && absente) return absente;

  return (
    <div
      className={`${s.photo} ${className ?? ""}`}
      data-pret={pret || undefined}
      data-echec={perdue || undefined}
      data-forme={forme}
    >
      {source ? (
        forme === "cadre" ? (
          <Image
            key={source.src}
            src={source.src}
            alt={decorative ? "" : source.alt}
            ref={verifier}
            fill
            sizes={sizes}
            loading={eager ? "eager" : "lazy"}
            fetchPriority={eager ? "high" : undefined}
            onLoad={() => setPret(true)}
            onError={echec}
          />
        ) : (
          <Image
            key={source.src}
            src={source.src}
            alt={decorative ? "" : source.alt}
            ref={verifier}
            width={1600}
            height={1200}
            sizes={sizes}
            loading={eager ? "eager" : "lazy"}
            onLoad={() => setPret(true)}
            onError={echec}
          />
        )
      ) : null}
    </div>
  );
}
