"use client";

// Panneau « Demander une visite » : le bien rappelé (vignette, réf., prix),
// les moments qui vous arrangent (des cases, pas un agenda : le cabinet ne
// prend pas de rendez-vous en ligne, brief §7), les coordonnées, un mot libre
// et « J'ai aussi un bien à vendre ». Tout part par le formulaire du socle
// (`useFormulaireContact`, objet « Un bien en particulier », référence
// connue) : les choix sont écrits dans le message, que l'agent lit tel quel.
import Image from "next/image";
import { useState } from "react";
import { Honeypot } from "@/components/forms/Honeypot";
import { agency } from "@/lib/agency";
import { CONTACT_MESSAGE_MAX } from "@/lib/forms/contact-schema";
import { ID, useFormulaireContact } from "@/socle/contact/useFormulaireContact";
import b from "../base.module.css";
import { type BienVitrine, messageVisite } from "../liens";
import { Accord, Echec, Ligne, Merci, Resume } from "./champs";
import f from "./formulaires.module.css";

const MOMENTS = [
  "En semaine, en journée",
  "En semaine, en fin de journée",
  "Le samedi",
] as const;

/** Libellés courts des cases (une ligne chacun) ; le message garde le long. */
const COURT: Record<(typeof MOMENTS)[number], string> = {
  "En semaine, en journée": "Semaine, journée",
  "En semaine, en fin de journée": "Semaine, soir",
  "Le samedi": "Samedi",
};

function composer(
  base: string,
  moments: readonly string[],
  mot: string,
  vendre: boolean,
): string {
  return [
    base,
    moments.length
      ? `Moments qui m’arrangent : ${moments.map((m) => m.toLowerCase()).join(" ; ")}.`
      : "",
    mot.trim(),
    vendre ? "J’ai aussi un bien à vendre." : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export function FormVisite({
  bien,
  fermer,
}: {
  bien: BienVitrine;
  fermer: () => void;
}) {
  const base = messageVisite(bien);
  const [moments, setMoments] = useState<string[]>([]);
  const [mot, setMot] = useState("");
  const [vendre, setVendre] = useState(false);
  const {
    envoye,
    failed,
    formAction,
    pending,
    values,
    errors,
    summary,
    summaryAttempt,
    liste,
    page,
    referer,
    update,
    onSubmit,
    appuiEnvoi,
    champ,
  } = useFormulaireContact({
    objet: "bien",
    reference: bien.reference,
    message: base,
    bien: null,
  });

  if (envoye) {
    return (
      <Merci
        titre="Votre demande de visite est bien arrivée."
        fermer={fermer}
      />
    );
  }

  const changer = (m: string[], t: string, v: boolean) =>
    update("message", composer(base, m, t, v));

  const reste = CONTACT_MESSAGE_MAX - values.message.length;

  return (
    <form
      action={formAction}
      onSubmit={onSubmit}
      noValidate
      className={f.form}
      aria-busy={pending || undefined}
    >
      <div className={f.rappel}>
        {bien.photo ? (
          <div className={`${b.fixe} ${f.rappelPhoto}`}>
            <Image src={bien.photo.src} alt="" fill sizes="112px" />
          </div>
        ) : null}
        <div className={b.num}>
          <p className={f.rappelTitre}>{bien.titre}</p>
          {bien.lieu ? <p>{bien.lieu}</p> : null}
          {bien.prix ? <p className={f.rappelPrix}>{bien.prix}</p> : null}
        </div>
      </div>

      {summary ? <Resume erreurs={liste} attempt={summaryAttempt} /> : null}

      <input type="hidden" name="objet" value="bien" />
      <input
        type="hidden"
        name="propertyReference"
        value={values.propertyReference}
      />
      <input type="hidden" name="message" value={values.message} />
      <input type="hidden" name="page" value={page} />
      <input type="hidden" name="referer" value={referer} />
      <Honeypot />

      <fieldset className={f.groupe}>
        <legend className={f.label}>
          Quand pourriez-vous visiter ?
          <span className={f.facultatif}> facultatif</span>
        </legend>
        <div className={`${f.cases} ${f.moments}`}>
          {MOMENTS.map((m) => (
            <label key={m} className={f.case}>
              <input
                type="checkbox"
                checked={moments.includes(m)}
                onChange={(e) => {
                  const next = e.currentTarget.checked
                    ? MOMENTS.filter((x) => x === m || moments.includes(x))
                    : moments.filter((x) => x !== m);
                  setMoments(next);
                  changer(next, mot, vendre);
                }}
              />
              <span>{COURT[m]}</span>
            </label>
          ))}
        </div>
        <p className={f.aide}>
          Nous vous rappelons pour fixer l’heure ensemble.
        </p>
      </fieldset>

      <div className={f.deux}>
        <Ligne field="firstName" label="Prénom" errors={errors}>
          <input
            {...champ("firstName")}
            className={f.champ}
            name="firstName"
            autoComplete="given-name"
            value={values.firstName}
            onChange={(e) => update("firstName", e.currentTarget.value)}
          />
        </Ligne>
        <Ligne field="lastName" label="Nom" errors={errors}>
          <input
            {...champ("lastName")}
            className={f.champ}
            name="lastName"
            autoComplete="family-name"
            value={values.lastName}
            onChange={(e) => update("lastName", e.currentTarget.value)}
          />
        </Ligne>
      </div>
      <div className={f.deux}>
        <Ligne
          field="phone"
          label="Téléphone"
          optional
          aide="Le plus simple pour convenir de l’heure."
          errors={errors}
        >
          <input
            {...champ("phone")}
            className={`${f.champ} ${b.num}`}
            type="tel"
            name="phone"
            autoComplete="tel"
            inputMode="tel"
            value={values.phone}
            onChange={(e) => update("phone", e.currentTarget.value)}
          />
        </Ligne>
        <Ligne field="email" label="E-mail" errors={errors}>
          <input
            {...champ("email")}
            className={f.champ}
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            spellCheck={false}
            value={values.email}
            onChange={(e) => update("email", e.currentTarget.value)}
          />
        </Ligne>
      </div>

      <Ligne
        field="message"
        label="Un mot à ajouter"
        optional
        aide={
          reste < 60
            ? `Il reste ${Math.max(reste, 0)} caractères.`
            : "Une question sur le bien, votre projet…"
        }
        errors={errors}
      >
        <textarea
          id={ID.message}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={`${ID.message}-aide${errors.message ? ` ${ID.message}-erreur` : ""}`}
          className={`${f.champ} ${f.zone}`}
          rows={2}
          value={mot}
          onChange={(e) => {
            const t = e.currentTarget.value;
            setMot(t);
            changer(moments, t, vendre);
          }}
        />
      </Ligne>

      <label className={`${f.case} ${f.caseSeule}`}>
        <input
          type="checkbox"
          checked={vendre}
          onChange={(e) => {
            const v = e.currentTarget.checked;
            setVendre(v);
            changer(moments, mot, v);
          }}
        />
        <span>J’ai aussi un bien à vendre</span>
      </label>

      {failed ? <Echec /> : null}

      {/* La case de consentement, obligatoire, vit dans le pied collant, juste
          au-dessus du bouton : jamais à moitié cachée sous lui. */}
      <div className={f.envoi}>
        <Accord
          checked={values.rgpd}
          onChange={(v) => update("rgpd", v)}
          attrs={champ("rgpd")}
          errors={errors}
          pour="organiser cette visite"
        />
        <button
          type="submit"
          className={b.btn}
          aria-disabled={pending}
          onPointerDown={appuiEnvoi}
        >
          {pending ? "Envoi en cours…" : "Envoyer la demande"}
        </button>
        <p className={b.num}>
          ou appelez le{" "}
          <a className={b.u} href={agency.phone.href}>
            {agency.phone.display}
          </a>
        </p>
      </div>
    </form>
  );
}
