// Page du registre (accueil et /biens) : la phrase d'ouverture tirée des
// données, puis tout de suite la liste complète des biens, l'alerte, et sur
// l'accueil seulement le cabinet en un bloc et la vente en une ligne.
import Link from "next/link";
import type { ReactNode } from "react";
import { agency } from "@/lib/agency";
import {
  avisGoogle,
  enLettres,
  listViews,
  majuscule,
  moisCourant,
  offreDe,
  offreVerbes,
  villesPhrase,
} from "@/socle/donnees";
import s from "./base.module.css";
import { bienRegistre, liens, rue } from "./donnees";
import { FormulaireAlerte } from "./formulaires/Alerte";
import pg from "./pages.module.css";
import { Registre } from "./Registre";

export async function PageRegistre({ accueil }: { accueil: boolean }) {
  const views = await listViews();
  const biens = (views ?? []).map(bienRegistre);
  const n = biens.length;
  const villes = views ? villesPhrase(views) : null;
  const phrase = n
    ? `${majuscule(enLettres(n))} ${n > 1 ? "biens" : "bien"} ${offreVerbes(offreDe(views))}${villes ? ` ${villes}` : ""}.`
    : "Le registre des biens du cabinet.";

  return (
    <div className={pg.registrePage}>
      <section
        className={`${s.w} ${pg.ouverture}`}
        aria-labelledby="registre-h1"
      >
        <p className={s.cap}>Registre, {moisCourant()}</p>
        <h1 id="registre-h1" className={`${s.serif} ${pg.h1}`}>
          {insecables(phrase, views)}
        </h1>
      </section>

      <section className={`${s.w} ${pg.liste}`} aria-label="Les biens">
        {views === null ? (
          <p className={pg.vide}>
            La liste des biens est momentanément indisponible. Appelez-nous au{" "}
            <a className={`${s.u} ${s.num}`} href={agency.phone.href}>
              {agency.phone.display}
            </a>{" "}
            : nous vous dirons ce qui est à vendre en ce moment.
          </p>
        ) : n === 0 ? (
          <p className={pg.vide}>
            Aucun bien n’est au registre en ce moment. Laissez votre e-mail
            ci-dessous : nous vous écrivons quand un bien arrive.
          </p>
        ) : (
          <Registre biens={biens} />
        )}
      </section>

      <section className={`${s.w} ${pg.alerte}`}>
        <FormulaireAlerte />
      </section>

      {accueil ? <Cabinet /> : null}
    </div>
  );
}

/** Les noms de ville ne se coupent pas à leur trait d'union (« Levallois-/Perret »). */
function insecables(
  phrase: string,
  views: Awaited<ReturnType<typeof listViews>>,
): ReactNode[] {
  const villes = [
    ...new Set(
      (views ?? []).map((v) => v.city).filter((c): c is string => !!c),
    ),
  ].filter((c) => c.includes("-"));
  if (!villes.length) return [phrase];
  const motif = new RegExp(
    `(${villes.map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
  );
  return phrase.split(motif).map((morceau, k) =>
    villes.includes(morceau) ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: morceaux d'une phrase fixe
      <span key={k} className={s.nowrap}>
        {morceau}
      </span>
    ) : (
      morceau
    ),
  );
}

async function Cabinet() {
  const { note, nombre } = await avisGoogle();
  const source = agency.google.profileUrl ?? agency.google.href;
  return (
    <>
      <section
        className={`${s.w} ${pg.cabinet} ${s.num}`}
        aria-labelledby="cabinet-t"
      >
        <div className={pg.cabinetCol}>
          <h2 id="cabinet-t" className={s.cap}>
            Le cabinet
          </h2>
          <p>
            Agent immobilier indépendant, au {rue} depuis {agency.since}. Nous
            faisons visiter nous-mêmes chacun de nos biens.
          </p>
          <Link className={s.u} href={liens.cabinet}>
            Le cabinet en détail
          </Link>
        </div>
        <div className={pg.cabinetCol}>
          <h3 className={s.cap}>Adresse</h3>
          <address>
            {rue}
            <br />
            {agency.address.postalCode} {agency.address.city}
          </address>
          <a className={s.u} href={agency.mapsDirections}>
            Itinéraire
          </a>
        </div>
        <div className={pg.cabinetCol}>
          <h3 className={s.cap}>Horaires</h3>
          <dl className={pg.heures}>
            {agency.hours.map((h) => (
              <div key={h.days}>
                <dt>{h.days}</dt>
                <dd>{h.time}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className={pg.cabinetCol}>
          <h3 className={s.cap}>Avis Google</h3>
          <p className={pg.note}>
            {note}
            <span>/5</span>
          </p>
          <a className={s.u} href={source} target="_blank" rel="noopener">
            {nombre} avis, sur Google
          </a>
        </div>
      </section>
      <p className={`${s.w} ${pg.vendre}`}>
        <span>Vous vendez ?</span> Nous commençons toujours par une visite.{" "}
        <Link className={s.u} href={liens.estimation}>
          Faire estimer votre bien
        </Link>
      </p>
    </>
  );
}
