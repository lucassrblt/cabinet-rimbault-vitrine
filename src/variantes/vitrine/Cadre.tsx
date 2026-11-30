import type { ReactNode } from "react";
import s from "./base.module.css";
import { Contacts } from "./contact/Contacts";
import { Entete } from "./Entete";
import { Pied } from "./Pied";

// Cadre de la Vitrine : en-tête bas, <main>, pied (l'enseigne). `Contacts`
// tient les panneaux « Demander une visite » et « Prévenez-moi du prochain
// bien », ouverts depuis n'importe quelle page du site.
export function Cadre({ children }: { children: ReactNode }) {
  return (
    <div className={s.site} data-vitrine>
      <a className={`${s.sr} ${s.evitement}`} href="#contenu">
        Aller au contenu
      </a>
      <Contacts>
        <Entete />
        <main id="contenu" className={s.main} tabIndex={-1}>
          {children}
        </main>
        <Pied />
      </Contacts>
    </div>
  );
}
