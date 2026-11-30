import type { ReactNode } from "react";
import s from "./base.module.css";
import { Entete } from "./Entete";
import { Pied } from "./Pied";

// Cadre du Registre : en-tête bas, <main>, pied réglementaire.
export function Cadre({ children }: { children: ReactNode }) {
  return (
    <div className={s.site}>
      <a className={`${s.sr} ${s.evitement}`} href="#contenu">
        Aller au contenu
      </a>
      <Entete />
      <main id="contenu" className={s.main} tabIndex={-1}>
        {children}
      </main>
      <Pied />
    </div>
  );
}
