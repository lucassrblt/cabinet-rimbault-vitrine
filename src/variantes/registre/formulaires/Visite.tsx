"use client";

// Demande de visite, dans le panneau ou sur la page du bien : « Visiter
// l’appartement 2 pièces (réf. 10.131) ». La référence est déjà remplie (objet « bien ») ; l'acheteur coche
// ses créneaux (semaine ou samedi, matin ou après-midi), ajoute un mot s'il
// le veut et dit, s'il le veut, s'il a un bien à vendre.
// L'API n'a pas (encore) de champ pour les créneaux : ils partent, avec la
// question vendeur, en tête du message (500 caractères au plus en tout).
// Comportement : `useFormulaireContact` (validation, envoi, anti-spam).
// La confirmation reste en place, avec les horaires, sans promettre de délai.
import { useEffect, useRef, useState } from "react";
import { agency } from "@/lib/agency";
import { CONTACT_MESSAGE_MAX } from "@/lib/forms/contact-schema";
import { useFormulaireContact } from "@/socle/contact/useFormulaireContact";
import s from "../base.module.css";
import {
  Accord,
  Echec,
  Horaires,
  Ligne,
  Piege,
  Resume,
  useIds,
} from "./champs";
import f from "./formulaires.module.css";

const CRENEAUX = [
  { value: "semaine-matin", label: "En semaine, le matin" },
  { value: "semaine-apres-midi", label: "En semaine, l’après-midi" },
  { value: "samedi-matin", label: "Le samedi, le matin" },
  { value: "samedi-apres-midi", label: "Le samedi, l’après-midi" },
] as const;

type Creneau = (typeof CRENEAUX)[number]["value"];
type Vendeur = "" | "oui" | "non";

function composer(
  reference: string,
  creneaux: readonly Creneau[],
  vendeur: Vendeur,
  libre: string,
): string {
  const lignes = [`Demande de visite, réf. ${reference}.`];
  if (creneaux.length) {
    const mots = CRENEAUX.filter((c) => creneaux.includes(c.value)).map((c) =>
      c.label.toLowerCase(),
    );
    lignes.push(`Créneaux souhaités : ${mots.join(" ; ")}.`);
  }
  if (vendeur) lignes.push(`Bien à vendre : ${vendeur}.`);
  const tete = lignes.join("\n");
  return libre.trim() ? `${tete}\n\n${libre}` : tete;
}

export function FormulaireVisite({
  reference,
  bien,
  /** Niveau du titre : h2 sur la page, h3 dans le panneau. */
  Titre = "h3",
}: {
  reference: string;
  /** « l’appartement 2 pièces » : le bien nommé dans le titre. */
  bien?: string;
  Titre?: "h2" | "h3";
}) {
  const [creneaux, setCreneaux] = useState<Creneau[]>([]);
  const [vendeur, setVendeur] = useState<Vendeur>("");
  const [libre, setLibre] = useState("");
  const {
    envoye,
    failed,
    formAction,
    pending,
    values,
    errors,
    summary,
    summaryAttempt,
    page,
    referer,
    update,
    onSubmit,
    appuiEnvoi,
    champ,
  } = useFormulaireContact({
    objet: "bien",
    reference,
    message: composer(reference, [], "", ""),
    bien: null,
  });
  const { base, id, attrs, liste } = useIds(["phone", "message"]);
  const titreId = `${base}-titre`;

  // Place laissée au mot libre, une fois l'en-tête du message écrit.
  const tete = composer(reference, creneaux, vendeur, "");
  const reste = Math.max(0, CONTACT_MESSAGE_MAX - tete.length - 2);

  const changer = (c: Creneau[], v: Vendeur, l: string) => {
    setCreneaux(c);
    setVendeur(v);
    setLibre(l);
    update("message", composer(reference, c, v, l));
  };

  if (envoye) return <Confirmation reference={reference} Titre={Titre} />;

  return (
    <form
      action={formAction}
      onSubmit={onSubmit}
      noValidate
      className={f.form}
      aria-busy={pending || undefined}
      aria-labelledby={titreId}
    >
      <Titre id={titreId} className={f.titre}>
        {bien ? (
          <>
            Visiter {bien}{" "}
            <span className={`${s.num} ${s.nowrap}`}>(réf. {reference})</span>
          </>
        ) : (
          <>
            Visiter le <span className={s.num}>{reference}</span>
          </>
        )}
      </Titre>
      <p className={f.consigne}>
        Nous faisons visiter nous-mêmes, sur rendez-vous. Dites-nous quand vous
        êtes disponible : nous vous recontactons pour fixer l’heure.
      </p>

      {summary ? (
        <Resume erreurs={liste(errors)} attempt={summaryAttempt} />
      ) : null}

      <input type="hidden" name="objet" value="bien" />
      <input
        type="hidden"
        name="propertyReference"
        value={values.propertyReference}
      />
      <input type="hidden" name="message" value={values.message} />
      <input type="hidden" name="page" value={page} />
      <input type="hidden" name="referer" value={referer} />
      <Piege />

      <fieldset className={f.groupe}>
        <legend className={f.label}>
          Vos disponibilités
          <span className={f.facultatif}> facultatif</span>
        </legend>
        <div className={`${f.cases} ${f.creneaux}`}>
          {CRENEAUX.map((c) => (
            <label key={c.value} className={f.caseChoix}>
              <input
                type="checkbox"
                checked={creneaux.includes(c.value)}
                onChange={(e) =>
                  changer(
                    e.currentTarget.checked
                      ? [...creneaux, c.value]
                      : creneaux.filter((x) => x !== c.value),
                    vendeur,
                    libre,
                  )
                }
              />
              <span>{c.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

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
          aide="Pour convenir de l’heure plus vite."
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
        label="Un mot à ajouter"
        optional
        aide={`${reste} caractères au plus.`}
        aideId={`${id("message")}-aide`}
        erreur={errors.message}
        erreurId={`${id("message")}-erreur`}
      >
        <textarea
          id={id("message")}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={
            [
              `${id("message")}-aide`,
              errors.message && `${id("message")}-erreur`,
            ]
              .filter(Boolean)
              .join(" ") || undefined
          }
          className={`${f.champ} ${f.zone}`}
          rows={3}
          maxLength={reste}
          value={libre}
          onChange={(e) => changer(creneaux, vendeur, e.currentTarget.value)}
        />
      </Ligne>

      <fieldset className={f.groupe}>
        <legend className={f.label}>
          Avez-vous un bien à vendre ?
          <span className={f.facultatif}> facultatif</span>
        </legend>
        <div className={f.cases}>
          {(["oui", "non"] as const).map((v) => (
            <label key={v} className={f.caseChoix}>
              <input
                type="radio"
                name={`${base}-vendeur`}
                checked={vendeur === v}
                onChange={() => changer(creneaux, v, libre)}
              />
              <span>{v === "oui" ? "Oui" : "Non"}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <Accord
        inputProps={attrs(champ, "rgpd", errors)}
        checked={values.rgpd}
        onChange={(c) => update("rgpd", c)}
        erreur={errors.rgpd}
        erreurId={`${id("rgpd")}-erreur`}
        pour="organiser cette visite"
      />

      {failed ? <Echec /> : null}

      <div className={f.envoi}>
        <button
          type="submit"
          className={s.btn}
          aria-disabled={pending}
          onPointerDown={appuiEnvoi}
        >
          {pending ? "Envoi en cours…" : "Envoyer la demande"}
        </button>
        <span className={f.ou}>
          ou appelez le{" "}
          <a className={`${s.u} ${s.num} ${s.nowrap}`} href={agency.phone.href}>
            {agency.phone.display}
          </a>
        </span>
      </div>
    </form>
  );
}

function Confirmation({
  reference,
  Titre,
}: {
  reference: string;
  Titre: "h2" | "h3";
}) {
  const titre = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titre.current?.focus();
  }, []);
  return (
    <div className={`${f.merci} ${s.apparait}`}>
      <Titre ref={titre} tabIndex={-1} className={f.titre}>
        Votre demande de visite du <span className={s.num}>{reference}</span>{" "}
        est bien arrivée.
      </Titre>
      <p>Nous vous recontactons pour fixer le rendez-vous. Nos horaires :</p>
      <Horaires />
      <p>
        Vous pouvez aussi nous appeler au{" "}
        <a className={`${s.u} ${s.num} ${s.nowrap}`} href={agency.phone.href}>
          {agency.phone.display}
        </a>
        .
      </p>
    </div>
  );
}
