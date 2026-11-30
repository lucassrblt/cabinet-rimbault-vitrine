import type { Metadata } from "next";
import Link from "next/link";
import { fr } from "@/components/owners/typo";
import { agency } from "@/lib/agency";
import { DEROULE } from "@/socle/vendre";
import s from "@/variantes/vitrine/base.module.css";
import { liens } from "@/variantes/vitrine/liens";
import p from "@/variantes/vitrine/pages.module.css";
import { Titre } from "@/variantes/vitrine/Titre";

// Vendre, en second : la Vitrine parle d'abord aux acheteurs. Une phrase
// (notre façon d'estimer), l'estimation et le téléphone, puis le déroulé
// d'une vente en six temps, en liste à filets (textes du socle, mot pour
// mot), et dessous l'estimation et les honoraires. L'engagement « pas
// d'estimation gonflée » vit sur Le cabinet, pas en double ici.

export const metadata: Metadata = {
  title: "Vendre avec nous",
  description:
    "Vendre un appartement ou une maison à Asnières-sur-Seine avec le Cabinet Rimbault : l’estimation, puis le déroulé de la vente.",
};

export default function VendreVitrine() {
  return (
    <div className={`${s.w} ${p.page}`}>
      <header className={`${p.tete} ${p.teteLarge}`}>
        <Titre surtitre="Vendre avec nous">
          {fr(
            "Nous commençons toujours par une visite. Le prix que nous vous donnons est celui auquel nous pensons pouvoir vendre, pas celui qui ferait plaisir.",
          )}
        </Titre>
        <p className={p.actions}>
          <Link className={`${s.btn} ${s.contour}`} href={liens.estimation}>
            Faire estimer votre bien
          </Link>
          <a className={`${s.u} ${s.num}`} href={agency.phone.href}>
            <span className={s.sr}>Appeler le </span>
            {agency.phone.display}
          </a>
        </p>
      </header>

      <section className={p.deroule} aria-labelledby="deroule-t">
        <h2 id="deroule-t" className={s.rep}>
          Comment se passe une vente
        </h2>
        <ol>
          {DEROULE.map((etape) => (
            <li key={etape.titre}>
              <h3>{etape.titre}</h3>
              <p>{fr(etape.texte)}</p>
            </li>
          ))}
        </ol>
        <p className={`${p.actions} ${p.deroulePied}`}>
          <Link className={s.u} href={liens.estimation}>
            Faire estimer votre bien
          </Link>
          <Link className={s.u} href={liens.honoraires}>
            Nos honoraires
          </Link>
        </p>
      </section>
    </div>
  );
}
