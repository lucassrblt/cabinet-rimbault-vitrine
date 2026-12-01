import Link from "next/link";
import { agency } from "@/lib/agency";
import { liensDe } from "@/socle/versions";
import s from "@/variantes/registre/base.module.css";
import pg from "@/variantes/registre/pages.module.css";
import { RACINE } from "@/variantes/registre/types";

// Bien inconnu ou retiré, adresse sans page : rendue dans le cadre du Registre.
export default function NotFound() {
  const liens = liensDe(RACINE);
  return (
    <div className={`${s.w} ${pg.page}`}>
      <div className={pg.tetePage}>
        <p className={pg.surtitre}>Page introuvable</p>
        <h1 className={`${s.serif} ${pg.phrase}`}>
          Ce bien n’est plus au registre, ou l’adresse a changé.
        </h1>
      </div>
      <p className={pg.actionsLigne}>
        <Link className={s.btn} href={liens.biens}>
          Voir les biens du registre
        </Link>
        <a className={`${s.u} ${s.num}`} href={agency.phone.href}>
          {agency.phone.display}
        </a>
      </p>
    </div>
  );
}
