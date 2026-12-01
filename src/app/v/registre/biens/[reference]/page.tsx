import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { agency } from "@/lib/agency";
import { getProperty } from "@/lib/api/properties";
import type { Property } from "@/lib/api/types";
import { pageTitle, toPropertyView } from "@/lib/property/view";
import { listViews } from "@/socle/donnees";
import { AutresBiens } from "@/variantes/registre/AutresBiens";
import s from "@/variantes/registre/base.module.css";
import { bienRegistre, liens } from "@/variantes/registre/donnees";
import { Fiche } from "@/variantes/registre/Fiche";
import pg from "@/variantes/registre/pages.module.css";

// Page d'un bien : l'adresse partageable du panneau. Même fiche, même ordre ;
// ici les photos à gauche et l'identité, le prix et la visite collants à
// droite ; DPE, GES et coût de l'énergie visibles sans clic. En bas, les
// autres biens du registre, pour comparer.

type Props = { params: Promise<{ reference: string }> };

async function lireReference(params: Props["params"]): Promise<string> {
  const { reference } = await params;
  try {
    return decodeURIComponent(reference);
  } catch {
    return reference;
  }
}

async function charger(reference: string): Promise<Property | null | "erreur"> {
  try {
    return await getProperty(reference);
  } catch (error) {
    console.error(error);
    return "erreur";
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const property = await charger(await lireReference(params));
  if (property === "erreur" || !property) return { title: "Page introuvable" };
  return { title: pageTitle(toPropertyView(property)) };
}

export default async function FicheRegistre({ params }: Props) {
  const property = await charger(await lireReference(params));
  if (property === "erreur") {
    return (
      <div className={`${s.w} ${pg.page}`}>
        <div className={pg.tetePage}>
          <h1>Fiche momentanément indisponible</h1>
          <p>
            Réessayez dans un instant, ou appelez le cabinet au{" "}
            <a className={`${s.u} ${s.num}`} href={agency.phone.href}>
              {agency.phone.display}
            </a>
            .
          </p>
        </div>
      </div>
    );
  }
  if (!property) notFound();

  const bien = bienRegistre(toPropertyView(property));
  const views = (await listViews()) ?? [];
  const rang = views.findIndex((v) => v.reference === bien.view.reference);
  const total = views.length;
  const voisin = (k: number) => views[(k + total) % total];
  const precedent = rang >= 0 && total > 1 ? voisin(rang - 1) : null;
  const suivant = rang >= 0 && total > 1 ? voisin(rang + 1) : null;
  const autres = views.filter((v) => v.reference !== bien.view.reference);

  return (
    <div className={s.w}>
      <nav className={pg.ficheHaut} aria-label="Dans le registre">
        <Link className={s.u} href={liens.biens}>
          Tout le registre
        </Link>
        <span className={`${pg.ficheNav} ${s.num}`}>
          {rang >= 0 ? (
            <span>
              Bien {rang + 1} sur {total}
            </span>
          ) : null}
          {precedent ? (
            <Link
              className={s.l}
              href={liens.fiche(precedent.reference)}
              aria-label={`Bien précédent, réf. ${precedent.reference}`}
            >
              ← {precedent.reference}
            </Link>
          ) : null}
          {suivant ? (
            <Link
              className={s.l}
              href={liens.fiche(suivant.reference)}
              aria-label={`Bien suivant, réf. ${suivant.reference}`}
            >
              {suivant.reference} →
            </Link>
          ) : null}
        </span>
      </nav>

      <Fiche bien={bien} mode="page" />

      {autres.length ? (
        <section className={pg.autres} aria-labelledby="autres-t">
          <h2 id="autres-t" className={s.cap}>
            Les autres biens du registre
          </h2>
          <AutresBiens biens={autres.map(bienRegistre)} />
        </section>
      ) : null}
    </div>
  );
}
