// Le cartel vide au bout de l'accrochage : un cadre de la taille d'une petite
// photo, sans image, et « Le prochain bien n'est pas encore accroché ».
// Geste de galerie (le mur qui attend la prochaine œuvre) au service de
// l'acheteur que les biens accrochés ne retiennent pas : « Être prévenu »
// ouvre le formulaire de contact, objet « autre », message prérempli. Aucune
// promesse de suivi n'est écrite tant que l'agent ne l'a pas confirmée.
import Link from "next/link";
import type { CSSProperties } from "react";
import s from "./base.module.css";
import { ALERTE_HREF } from "./Visite";

export function CartelVide({
  className,
  cadreClassName,
  style,
}: {
  className?: string;
  cadreClassName?: string;
  style?: CSSProperties;
}) {
  return (
    <div className={`${s.vide} ${className ?? ""}`} style={style} data-rv>
      <div
        className={`${s.videCadre} ${s.fade} ${cadreClassName ?? ""}`}
        aria-hidden
      />
      <div className={`${s.cartel} ${s.videCartel}`}>
        <span className={`${s.ti} ${s.up}`}>
          Le prochain bien n’est pas encore accroché.
        </span>
        <span className={s.up} style={{ "--i": 1 } as CSSProperties}>
          Dites-nous ce que vous cherchez : le type, le budget, le quartier.
        </span>
        <Link
          className={`${s.u} ${s.up} ${s.videLien}`}
          style={{ "--i": 2 } as CSSProperties}
          href={ALERTE_HREF}
        >
          Être prévenu des prochains biens
        </Link>
      </div>
    </div>
  );
}
