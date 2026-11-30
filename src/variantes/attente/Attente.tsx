import Link from "next/link";
import { listViews, titreCartel } from "@/socle/donnees";
import { liensDe, VERSIONS, type Version } from "@/socle/versions";
import s from "./attente.module.css";

// Page d'attente d'un site en préparation (Registre, Vitrine) : son parti pris
// et les biens lus par le socle commun, pour vérifier que la couche de données
// sert déjà ce site. Remplacée par le vrai accueil dès qu'il existe.
export async function Attente({ slug }: { slug: Version["slug"] }) {
  const version = VERSIONS.find((v) => v.slug === slug) ?? VERSIONS[0];
  const views = await listViews();
  const galerie = liensDe("");
  return (
    <main className={s.page}>
      <p className={s.sur}>Cabinet Rimbault · site en préparation</p>
      <h1 className={s.titre}>{version.nom}</h1>
      <p className={s.parti}>{version.parti}</p>
      {views ? (
        <section aria-labelledby="biens" className={s.biens}>
          <h2 id="biens" className={s.sur}>
            {views.length} bien{views.length > 1 ? "s" : ""} servis par le socle
            commun
          </h2>
          <ul>
            {views.map((v) => (
              <li key={v.reference}>
                <Link href={galerie.fiche(v.reference)}>{titreCartel(v)}</Link>
                {v.priceLabel ? <span> · {v.priceLabel}</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className={s.parti}>L’API des biens ne répond pas.</p>
      )}
    </main>
  );
}
