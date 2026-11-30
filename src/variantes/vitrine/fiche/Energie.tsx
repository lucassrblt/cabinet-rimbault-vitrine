// Performance énergétique de la fiche, sur l'échelle officielle 2021 (DPE
// vert → rouge, GES en violets : seule exception à la palette de la marque).
// Sept barres de longueur croissante, la classe du bien sortie de la ligne et
// cerclée d'encre, sa valeur à côté. Coût annuel de l'énergie : les trois
// formulations d'`energyCosts` (mention obligatoire).
import { Fragment, type ReactNode } from "react";
import type { EnergyCosts, EnergyLabel } from "@/lib/property/energy";
import s from "../base.module.css";
import f from "./fiche.module.css";

const CLASSES = ["A", "B", "C", "D", "E", "F", "G"] as const;

function valeur(label: EnergyLabel): string | null {
  const i = label.value.indexOf(", ");
  return i >= 0 ? label.value.slice(i + 2) : null;
}

function Echelle({
  kind,
  titre,
  label,
}: {
  kind: "dpe" | "ges";
  titre: string;
  label: EnergyLabel;
}) {
  const v = valeur(label);
  return (
    <figure className={f.echelle}>
      <figcaption className={f.echelleT}>{titre}</figcaption>
      <div role="img" aria-label={`${label.title} : ${label.value}`}>
        {CLASSES.map((c, k) => {
          const act = label.grade === c;
          return (
            <div key={c} className={f.rang} data-act={act || undefined}>
              <span
                className={f.barreE}
                data-k={`${kind}${k + 1}`}
                style={{ width: `${30 + k * 10}%` }}
              >
                {c}
              </span>
              {act && v ? <span className={f.valeur}>{v}</span> : null}
            </div>
          );
        })}
      </div>
      {label.grade ? null : <p className={f.sansClasse}>{label.value}</p>}
    </figure>
  );
}

export function Energie({
  dpe,
  ges,
  costs,
}: {
  dpe: EnergyLabel;
  ges: EnergyLabel;
  costs: EnergyCosts;
}) {
  return (
    <section
      id="energie"
      className={`${f.energie} ${s.num}`}
      aria-labelledby="energie-t"
    >
      <h2 id="energie-t" className={f.rubrique}>
        Performance énergétique
      </h2>
      <div className={f.echelles}>
        <Echelle
          kind="dpe"
          titre="Consommation d’énergie, kWh/m²/an"
          label={dpe}
        />
        <Echelle
          kind="ges"
          titre="Émissions de gaz à effet de serre, kg CO₂/m²/an"
          label={ges}
        />
      </div>
      <p className={f.mention}>
        {ordinaux(costs.sentence)}
        {costs.note ? <> {ordinaux(costs.note)}</> : null}
      </p>
    </section>
  );
}

/** « 1er janvier 2021 » : l'ordinal en exposant (typographie française). */
function ordinaux(texte: string): ReactNode {
  return texte.split(/\b1er\b/).map((morceau, k, tous) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: découpage fixe d'un texte
    <Fragment key={k}>
      {morceau}
      {k < tous.length - 1 ? (
        <>
          1<sup className={f.exposant}>er</sup>
        </>
      ) : null}
    </Fragment>
  ));
}
