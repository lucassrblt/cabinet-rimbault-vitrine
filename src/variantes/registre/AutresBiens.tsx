"use client";

// « Les autres biens du registre », sous la page d'un bien : exactement la
// composition du registre (mêmes colonnes, mêmes en-têtes), sur toute la
// largeur du contenu.
import Link from "next/link";
import s from "./base.module.css";
import { ContenuLigne, EnTetes, reperesDe } from "./LigneBien";
import l from "./liste.module.css";
import { useEtatPhotos } from "./photo";
import type { BienRegistre } from "./types";

export function AutresBiens({ biens }: { biens: BienRegistre[] }) {
  const etat = useEtatPhotos();
  const { marques, avecRepere } = reperesDe(biens);
  return (
    <div
      className={`${l.registre} ${l.autres}`}
      data-repere={avecRepere ? "" : undefined}
    >
      <div className={l.corps}>
        <div className={l.tableau}>
          <EnTetes avecRepere={avecRepere} />
          <ol className={l.lignes}>
            {biens.map((b, k) => (
              <li key={b.view.reference}>
                <Link href={b.href} className={`${l.ligne} ${s.num}`}>
                  <ContenuLigne
                    bien={b}
                    marques={marques[k]}
                    avecRepere={avecRepere}
                    etat={etat}
                  />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
