"use client";

// Formulaire de la page Contact : le comportement du socle
// (`useFormulaireContact`), dessiné en lignes fines. Depuis un bien
// (`?ref=`), le bien est rappelé en vignette et sa référence part en champ
// caché ; depuis « Prévenez-moi » (`?alerte=1`), l'objet « Autre demande » et
// le message sont préremplis. Sans JavaScript : envoi par `action`.
import Image from "next/image";
import Link from "next/link";
import { Honeypot } from "@/components/forms/Honeypot";
import { CONTACT_MESSAGE_MAX } from "@/lib/forms/contact-schema";
import { OBJET_LABELS, OBJETS, type Objet } from "@/socle/contact/sujets";
import {
  type BienCite,
  ID,
  useFormulaireContact,
} from "@/socle/contact/useFormulaireContact";
import b from "../base.module.css";
import { liens } from "../liens";
import { Accord, Echec, Erreur, Ligne, Merci, Resume } from "./champs";
import f from "./formulaires.module.css";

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
    liste,
    citeBien,
    page,
    referer,
    update,
    onSubmit,
    appuiEnvoi,
    champ,
  } = useFormulaireContact({ objet, reference, message, bien });

  if (envoye) return <Merci titre="Votre message est bien arrivé." />;

  const longueur = values.message.length;

  return (
    <form
      action={formAction}
      onSubmit={onSubmit}
      noValidate
      className={f.form}
      aria-busy={pending || undefined}
      aria-labelledby="ecrire-t"
    >
      <h2 id="ecrire-t" className={f.titreForm}>
        Nous écrire
      </h2>

      {summary ? <Resume erreurs={liste} attempt={summaryAttempt} /> : null}

      {citeBien ? (
        <div className={f.rappel}>
          {citeBien.image ? (
            <div className={`${b.fixe} ${f.rappelPhoto}`}>
              <Image src={citeBien.image.src} alt="" fill sizes="112px" />
            </div>
          ) : null}
          <div className={b.num}>
            <p className={b.rep}>
              Votre message concerne · {citeBien.referenceLabel}
            </p>
            <Link className={f.rappelTitre} href={citeBien.href}>
              {citeBien.title}
            </Link>
            {citeBien.place ? <p>{citeBien.place}</p> : null}
            {citeBien.priceLabel ? (
              <p className={f.rappelPrix}>{citeBien.priceLabel}</p>
            ) : null}
          </div>
        </div>
      ) : null}

      <input type="hidden" name="page" value={page} />
      <input type="hidden" name="referer" value={referer} />
      <Honeypot />

      <fieldset
        className={f.groupe}
        id={ID.objet}
        tabIndex={-1}
        aria-invalid={errors.objet ? true : undefined}
        aria-describedby={errors.objet ? `${ID.objet}-erreur` : undefined}
      >
        <legend className={f.label}>Objet de votre message</legend>
        <div className={f.cases}>
          {objets.map((o) => (
            <label key={o} className={f.case}>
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
        <Erreur id={`${ID.objet}-erreur`} message={errors.objet} />
        {values.objet === "vente" ? (
          <p className={f.aide}>
            Pour faire estimer votre bien, le{" "}
            <Link className={b.u} href={liens.estimation}>
              questionnaire d’estimation
            </Link>{" "}
            va plus loin.
          </p>
        ) : null}
      </fieldset>

      {citeBien ? (
        <input
          type="hidden"
          name="propertyReference"
          value={values.propertyReference}
        />
      ) : (
        <Ligne
          field="propertyReference"
          label="Référence du bien"
          optional
          aide="Elle figure sur l’annonce, par exemple 10.131."
          errors={errors}
          className={`${f.reference} ${values.objet === "bien" ? f.ouverte : ""}`}
        >
          <input
            {...champ("propertyReference")}
            className={`${f.champ} ${f.court} ${b.num}`}
            name="propertyReference"
            autoComplete="off"
            spellCheck={false}
            value={values.propertyReference}
            onChange={(e) => update("propertyReference", e.currentTarget.value)}
          />
        </Ligne>
      )}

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
        <Ligne
          field="phone"
          label="Téléphone"
          optional
          aide="Si vous préférez que nous vous rappelions."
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
      </div>

      <Ligne
        field="message"
        label="Votre message"
        aide={`${entier.format(longueur)} sur ${entier.format(CONTACT_MESSAGE_MAX)} caractères.`}
        errors={errors}
      >
        <textarea
          {...champ("message")}
          className={`${f.champ} ${f.zone}`}
          name="message"
          rows={5}
          value={values.message}
          onChange={(e) => update("message", e.currentTarget.value)}
        />
      </Ligne>

      <Accord
        checked={values.rgpd}
        onChange={(v) => update("rgpd", v)}
        attrs={champ("rgpd")}
        errors={errors}
        pour="répondre à votre message"
      />

      {failed ? <Echec /> : null}

      <div className={f.envoi}>
        <button
          type="submit"
          className={b.btn}
          aria-disabled={pending}
          onPointerDown={appuiEnvoi}
        >
          {pending ? "Envoi en cours…" : "Envoyer le message"}
        </button>
      </div>
    </form>
  );
}
