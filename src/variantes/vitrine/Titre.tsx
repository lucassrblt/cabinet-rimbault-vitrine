import type { ReactNode } from "react";
import s from "./base.module.css";
import p from "./pages.module.css";

// Titre des pages intérieures : le surtitre en petites capitales et la
// phrase serif forment ensemble le h1. Ce qui se lit en premier est aussi ce
// que la balise annonce (« Le cabinet. Depuis 2009, … »).
export function Titre({
  surtitre,
  children,
}: {
  surtitre: string;
  children: ReactNode;
}) {
  return (
    <h1 className={p.titre}>
      <span className={p.h1}>{surtitre}</span>
      <span className={s.sr}>. </span>
      <span className={p.phrase}>{children}</span>
    </h1>
  );
}
