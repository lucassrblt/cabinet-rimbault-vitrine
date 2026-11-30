import Link from "next/link";
import { agency } from "@/lib/agency";
import s from "@/variantes/vitrine/base.module.css";
import { liens } from "@/variantes/vitrine/liens";
import p from "@/variantes/vitrine/pages.module.css";
import { Titre } from "@/variantes/vitrine/Titre";

// Bien retiré ou adresse sans page, dans le cadre de la Vitrine.
export default function NotFound() {
  return (
    <div className={`${s.w} ${p.page} ${p.introuvable}`}>
      <header className={p.tete}>
        <Titre surtitre="Page introuvable">
          Ce bien n’est plus en vitrine : il a peut-être été vendu ou loué.
        </Titre>
        <p className={p.actions}>
          <Link className={s.btn} href={liens.accueil}>
            Voir la vitrine
          </Link>
          <a
            className={`${s.btn} ${s.contour} ${s.num}`}
            href={agency.phone.href}
          >
            {agency.phone.display}
          </a>
        </p>
      </header>
    </div>
  );
}
