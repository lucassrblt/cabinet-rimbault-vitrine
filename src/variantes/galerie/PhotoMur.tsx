"use client";

// Photo au mur, en vraie couleur (aucun filtre). Trois règles :
// - jamais agrandie au-delà de sa résolution : l'optimiseur de next/image
//   n'agrandit pas (`withoutEnlargement`), donc la largeur naturelle du fichier
//   reçu est la largeur maximale d'affichage ; le cadre est plafonné à cette
//   largeur (en px CSS), son ratio est conservé ;
// - le cadre garde le ton du mur pendant le chargement, la photo arrive en
//   fondu (une fois) ;
// - une photo qui ne se charge pas (fichier supprimé, erreur du stockage)
//   cède la place à la suivante du bien (`secours`) ; s'il n'y en a plus,
//   le cadre reste vide, au ton du mur, avec la référence en petit : jamais
//   l'icône d'image cassée du navigateur. Sans légende (seconde photo d'une
//   grande œuvre), le cadre disparaît.
import Image from "next/image";
import { type SyntheticEvent, useState } from "react";
import s from "./base.module.css";

export function PhotoMur({
  src,
  secours = [],
  alt,
  sizes,
  className,
  eager = false,
  legende,
}: {
  src: string | undefined;
  /** Autres photos du bien, essayées dans l'ordre si `src` échoue. */
  secours?: readonly { url: string; alt: string }[];
  alt: string;
  sizes: string;
  className?: string;
  eager?: boolean;
  /** Texte du cadre vide (la référence), si aucune photo ne se charge. */
  legende?: string;
}) {
  const sources = [src ? { url: src, alt } : null, ...secours].filter(
    (p, k, all): p is { url: string; alt: string } =>
      !!p && all.findIndex((q) => q?.url === p.url) === k,
  );
  const [rang, setRang] = useState(0);
  const [cap, setCap] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);
  const courante = sources[rang];

  const onLoad = (e: SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    // Erreur survenue avant l'hydratation : next/image la rejoue en `onLoad`,
    // avec une image sans pixels.
    if (img.naturalWidth === 0) {
      setRang((r) => r + 1);
      return;
    }
    const frame = img.parentElement;
    if (frame) {
      // Plafond seulement si le fichier est plus étroit que le cadre.
      const width = frame.getBoundingClientRect().width;
      if (img.naturalWidth < width - 1) setCap(img.naturalWidth);
    }
    setLoaded(true);
  };

  if (!courante && !legende) return null;

  return (
    <div
      className={`${s.ph} ${s.fade} ${s.attente} ${className ?? ""}`}
      style={cap ? { maxWidth: cap } : undefined}
      data-loaded={loaded || undefined}
    >
      {courante ? (
        <Image
          key={courante.url}
          src={courante.url}
          alt={courante.alt}
          fill
          sizes={sizes}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
          onLoad={onLoad}
          onError={() => setRang((r) => r + 1)}
        />
      ) : legende ? (
        <span className={`${s.absente} ${s.num}`}>
          {legende}
          <span className={s.sr}>, photo indisponible</span>
        </span>
      ) : null}
    </div>
  );
}
