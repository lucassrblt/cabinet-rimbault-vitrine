"use client";

// Formulaire de la page Contact du Registre : l'objet (un bien, la vente de
// votre bien, une location, autre chose), puis les champs en lignes fines.
// Comportement : `useFormulaireContact`. Bien cité depuis une fiche (`?ref=`) :
// sa ligne du registre tient lieu de champ « Référence », envoyé caché.
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { agency } from "@/lib/agency";
import { CONTACT_MESSAGE_MAX } from "@/lib/forms/contact-schema";
import { OBJET_LABELS, OBJETS, type Objet } from "@/socle/contact/sujets";
import {
  type BienCite,
  useFormulaireContact,
} from "@/socle/contact/useFormulaireContact";
import { liensDe } from "@/socle/versions";
import s from "../base.module.css";
import { RACINE } from "../types";
import {
  Accord,
  Echec,
  Erreur,
  Horaires,
  Ligne,
  Piege,
  Resume,
  useIds,
} from "./champs";
import f from "./formulaires.module.css";

const liens = liensDe(RACINE);
const entier = new Intl.NumberFormat("fr-FR");

export function FormulaireContact({
  objets = OBJETS,
  objet,
  reference,
  message,
  bien,
}: {
  objets?: readonly Objet[];
  objet?: Objet;
  reference?: string;
  message?: string;
  bien: BienCite | null;
}) {
  const {
    envoye,
    failed,
    formAction,
    pending,
    values,
    errors,
    summary,
    summaryAttempt,
    citeBien,
    page,
    referer,
    update,
    onSubmit,
    appuiEnvoi,
    champ,
  } = useFormulaireContact({ objet, reference, message, bien });
  const { base, id, attrs, liste } = useIds([
    "propertyReference",
    "phone",
    "message",
  ]);
  const titreId = `${base}-titre`;

  if (envoye) return <Confirmation />;

  return (
    <form
      action={formAction}
      onSubmit={onSubmit}
      noValidate
      className={f.form}
      aria-busy={pending || undefined}
      aria-labelledby={titreId}
    >
      <h2 id={titreId} className={f.titre}>
        Nous écrire
      </h2>

      {summary ? (
        <Resume erreurs={liste(errors)} attempt={summaryAttempt} />
      ) : null}

      {citeBien ? <Cite bien={citeBien} /> : null}

      <input type="hidden" name="page" value={page} />
      <input type="hidden" name="referer" value={referer} />
      <Piege />

      <fieldset
        className={f.groupe}
        id={id("objet")}
        tabIndex={-1}
        aria-invalid={errors.objet ? true : undefined}
        aria-describedby={errors.objet ? `${id("objet")}-erreur` : undefined}
      >
        <legend className={f.label}>Votre message concerne</legend>
        <div className={f.cases}>
          {objets.map((o) => (
            <label key={o} className={f.caseChoix}>
              <input
                type="radio"
                name="objet"
                value={o}
                checked={values.objet === o}
                onChange={() => update("objet", o)}
              />
              <span>{OBJET_LABELS[o]}</span>
            </label>
          ))}
        </div>
        <Erreur id={`${id("objet")}-erreur`} message={errors.objet} />
        {values.objet === "vente" ? (
          <p className={f.aide}>
            Pour faire estimer votre bien, le{" "}
            <Link className={s.u} href={liens.estimation}>
              questionnaire d’estimation
            </Link>{" "}
            va plus vite.
          </p>
        ) : null}
      </fieldset>

      {citeBien ? (
        <input
          type="hidden"
          name="propertyReference"
          value={values.propertyReference}
        />
      ) : values.objet === "bien" ? (
        <Ligne
          htmlFor={id("propertyReference")}
          label="Référence du bien"
          optional
          aide="Elle figure en tête de chaque ligne du registre, par exemple 10.131."
          aideId={`${id("propertyReference")}-aide`}
          erreur={errors.propertyReference}
          erreurId={`${id("propertyReference")}-erreur`}
        >
          <input
            {...attrs(champ, "propertyReference", errors)}
            className={`${f.champ} ${f.court} ${s.num}`}
            name="propertyReference"
            autoComplete="off"
            spellCheck={false}
            value={values.propertyReference}
            onChange={(e) => update("propertyReference", e.currentTarget.value)}
          />
        </Ligne>
      ) : (
        <input type="hidden" name="propertyReference" value="" />
      )}

      <div className={f.deux}>
        <Ligne
          htmlFor={id("firstName")}
          label="Prénom"
          erreur={errors.firstName}
          erreurId={`${id("firstName")}-erreur`}
        >
          <input
            {...attrs(champ, "firstName", errors)}
            className={f.champ}
            name="firstName"
            autoComplete="given-name"
            value={values.firstName}
            onChange={(e) => update("firstName", e.currentTarget.value)}
          />
        </Ligne>
        <Ligne
          htmlFor={id("lastName")}
          label="Nom"
          erreur={errors.lastName}
          erreurId={`${id("lastName")}-erreur`}
        >
          <input
            {...attrs(champ, "lastName", errors)}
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
          htmlFor={id("email")}
          label="E-mail"
          erreur={errors.email}
          erreurId={`${id("email")}-erreur`}
        >
          <input
            {...attrs(champ, "email", errors)}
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
        <Ligne
          htmlFor={id("phone")}
          label="Téléphone"
          optional
          aide="Si vous préférez que nous vous rappelions."
          aideId={`${id("phone")}-aide`}
          erreur={errors.phone}
          erreurId={`${id("phone")}-erreur`}
        >
          <input
            {...attrs(champ, "phone", errors)}
            className={`${f.champ} ${s.num}`}
            type="tel"
            name="phone"
            autoComplete="tel"
            inputMode="tel"
            value={values.phone}
            onChange={(e) => update("phone", e.currentTarget.value)}
          />
        </Ligne>
      </div>
      <Ligne
        htmlFor={id("message")}
        label="Votre message"
        aide={`${entier.format(values.message.length)} sur ${entier.format(CONTACT_MESSAGE_MAX)} caractères.`}
        aideId={`${id("message")}-aide`}
        erreur={errors.message}
        erreurId={`${id("message")}-erreur`}
      >
        <textarea
          {...attrs(champ, "message", errors)}
          className={`${f.champ} ${f.zone}`}
          name="message"
          rows={5}
          value={values.message}
          onChange={(e) => update("message", e.currentTarget.value)}
        />
      </Ligne>

      <Accord
        inputProps={attrs(champ, "rgpd", errors)}
        checked={values.rgpd}
        onChange={(c) => update("rgpd", c)}
        erreur={errors.rgpd}
        erreurId={`${id("rgpd")}-erreur`}
        pour="répondre à votre message"
      />

      {failed ? <Echec /> : null}

      <div className={f.envoi}>
        <button
          type="submit"
          className={s.btn}
          aria-disabled={pending}
          onPointerDown={appuiEnvoi}
        >
          {pending ? "Envoi en cours…" : "Envoyer le message"}
        </button>
      </div>
    </form>
  );
}

/** Le bien cité, en une ligne du registre. */
function Cite({ bien }: { bien: BienCite }) {
  return (
    <div className={f.cite}>
      {bien.image ? (
        <div className={f.citePhoto}>
          <Image src={bien.image.src} alt="" fill sizes="88px" />
        </div>
      ) : null}
      <div className={`${f.citeTexte} ${s.num}`}>
        <span className={s.cap}>Votre message concerne</span>
        <span>
          <b>{bien.referenceLabel}</b>{" "}
          <Link className={s.u} href={bien.href}>
            {bien.title}
          </Link>
        </span>
        <span>{[bien.place, bien.priceLabel].filter(Boolean).join(", ")}</span>
      </div>
    </div>
  );
}

function Confirmation() {
  const titre = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titre.current?.focus();
  }, []);
  return (
    <div className={`${f.merci} ${s.apparait}`}>
      <h2 ref={titre} tabIndex={-1} className={f.titre}>
        Votre message est bien arrivé.
      </h2>
      <p>
        Nous vous répondons par e-mail, ou par téléphone si vous nous avez
        laissé votre numéro. Pour une question pressante, appelez le{" "}
        <a className={`${s.u} ${s.num} ${s.nowrap}`} href={agency.phone.href}>
          {agency.phone.display}
        </a>
        . Nos horaires :
      </p>
      <Horaires />
    </div>
  );
}
