// DPE et GES sur l'échelle officielle 2021 (DPE vert → rouge, GES en violets),
// en bandes horizontales : sept cases de A à G, la classe du bien est
// marquée d'un trait d'encre et porte sa valeur. Seule exception à la
// palette de la marque. Formulations des coûts : `energyCosts` (A29).
// `EnergieCompacte` : la même information en une ligne, pour la tête de
// fiche (deux pastilles et le coût), toujours visible sans clic.
import type { EnergyCosts, EnergyLabel } from "@/lib/property/energy";
import s from "./base.module.css";
import f from "./fiche.module.css";

const CLASSES = ["A", "B", "C", "D", "E", "F", "G"] as const;

function valeur(label: EnergyLabel): string | null {
  // « Classe D, 216 kWh/m²/an » → « 216 kWh/m²/an »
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
    <div className={f.echelle}>
      <p className={f.echelleT}>
        <span>{titre}</span>
        <b>
          {label.grade ? `Classe ${label.grade}` : label.value}
          {label.grade && v ? (
            <span className={s.num}>, {insecable(v)}</span>
          ) : null}
        </b>
      </p>
      <div
        className={f.cases}
        role="img"
        aria-label={`${label.title} : ${label.value}`}
      >
        {CLASSES.map((c, k) => (
          <span
            key={c}
            className={f.case}
            data-k={`${kind}${k + 1}`}
            data-act={label.grade === c || undefined}
          >
            {c}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Energie({
  dpe,
  ges,
  costs,
  Titre = "h3",
  id,
}: {
  dpe: EnergyLabel;
  ges: EnergyLabel;
  costs: EnergyCosts;
  Titre?: "h2" | "h3" | null;
  id?: string;
}) {
  return (
    <div className={f.energie}>
      {Titre ? (
        <Titre id={id} className={s.cap}>
          Performance énergétique
        </Titre>
      ) : null}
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
      <Excessive dpe={dpe} />
      <p className={f.mention}>
        {insecable(costs.sentence)}
        {costs.note ? ` ${costs.note}` : null}
      </p>
    </div>
  );
}

/**
 * Mention obligatoire des annonces de logements classés F ou G depuis le
 * 1er janvier 2022 (loi Climat et résilience). Tirée de la seule classe DPE
 * transmise par l'API : rien n'est ajouté quand la classe est absente.
 */
export function Excessive({ dpe }: { dpe: EnergyLabel }) {
  if (dpe.grade !== "F" && dpe.grade !== "G") return null;
  return (
    <p className={f.excessive}>
      Logement à consommation énergétique excessive&#8239;: classe&nbsp;
      {dpe.grade}
    </p>
  );
}

/** « non communiqué » et « 656 kWh/m²/an » ne se coupent pas. */
function insecable(texte: string): string {
  return texte
    .replace(/non communiqué/g, "non\u00a0communiqué")
    .replace(/(\d) (kWh|kg)/g, "$1\u00a0$2");
}

/** « entre 830 € et 1 190 € par an », tiré de la formulation A29. */
function fourchette(costs: EnergyCosts): string | null {
  const m = costs.sentence.match(/entre .+? par an/);
  return m ? m[0] : null;
}

function Pastille({
  kind,
  sigle,
  label,
}: {
  kind: "dpe" | "ges";
  sigle: string;
  label: EnergyLabel;
}) {
  const v = valeur(label);
  const k = label.grade ? CLASSES.indexOf(label.grade) + 1 : 0;
  return (
    <span className={f.pastilleLigne}>
      {label.grade ? (
        <span className={f.pastille} data-k={`${kind}${k}`} aria-hidden>
          {label.grade}
        </span>
      ) : null}
      <span>
        {label.grade ? (
          <>
            <span className={s.sr}>{label.title} : classe </span>
            <span aria-hidden>{sigle} </span>
            <b>{label.grade}</b>
            {v ? <span className={s.num}> · {insecable(v)}</span> : null}
          </>
        ) : (
          insecable(
            label.value.startsWith(sigle)
              ? label.value
              : `${sigle}\u202f: ${label.value.toLowerCase()}`,
          )
        )}
      </span>
    </span>
  );
}

export function EnergieCompacte({
  dpe,
  ges,
  costs,
}: {
  dpe: EnergyLabel;
  ges: EnergyLabel;
  costs: EnergyCosts;
}) {
  const cout = fourchette(costs);
  return (
    <div className={f.energieCompacte}>
      <Pastille kind="dpe" sigle="DPE" label={dpe} />
      <Pastille kind="ges" sigle="GES" label={ges} />
      <Excessive dpe={dpe} />
      <span className={f.coutCompact}>
        Énergie, coût estimé :{" "}
        {cout ? <span className={s.num}>{cout}</span> : "non\u00a0communiqué"}
      </span>
    </div>
  );
}
