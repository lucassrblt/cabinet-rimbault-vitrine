import type { ReactNode } from "react";
import { ficheHref, serifSpaces } from "@/socle/donnees";
import { polices } from "@/socle/polices";
import s from "./base.module.css";
import { Defilement } from "./Defilement";
import { Mur } from "./Mur";
import { Nav } from "./Nav";
import { Pied } from "./Pied";
import { biensAccroches } from "./photosEnLigne";

// Cadre de la Galerie : mur, en-tête, <main>, pied. Posé par le layout du
// groupe (galerie) et par la 404 racine (`app/not-found.tsx`), rendue hors de
// ce layout. Aucune API dynamique ici : la 404 racine doit rester statique.
export async function Cadre({ children }: { children: ReactNode }) {
  // Le bien à l'affiche du menu est celui qui ouvre l'accueil : le premier
  // de la salle qui a une photo en ligne (`biensAccroches`).
  const views = await biensAccroches();
  const affiche = views?.[0];
  return (
    <Mur className={`${polices} ${s.site}`}>
      <Defilement />
      <Nav
        count={views?.length ?? null}
        affiche={
          affiche
            ? {
                href: ficheHref(affiche.reference),
                reference: affiche.reference,
                prix: serifSpaces(affiche.priceLabel),
              }
            : null
        }
      />
      <main className={s.main}>{children}</main>
      <Pied />
    </Mur>
  );
}
