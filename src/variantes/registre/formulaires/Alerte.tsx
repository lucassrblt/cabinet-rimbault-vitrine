"use client";

// « Prévenez-moi des prochains biens » : au repos, un seul champ (l'e-mail)
// et un bouton. Dès que l'on s'en sert, le reste se déplie : prénom et nom
// (exigés par la validation commune), ce que l'on cherche (facultatif),
// l'accord. L'API n'a pas de sujet « alerte » : la demande part en « autre »
// (OTHER), le message préfixé, en attendant un sujet dédié côté API.
// Aucune promesse : la confirmation dit seulement que la demande est arrivée.
import { useEffect, useRef, useState } from "react";
import { useFormulaireContact } from "@/socle/contact/useFormulaireContact";
import s from "../base.module.css";
import { Accord, Echec, Ligne, Piege, Resume, useIds } from "./champs";
import f from "./formulaires.module.css";

const TETE = "Alerte : prévenez-moi des prochains biens.";
const MAX_LIBRE = 400;

function composer(libre: string): string {
  return libre.trim() ? `${TETE}\n\nCe que je cherche : ${libre}` : TETE;
}

export function FormulaireAlerte({
  Titre = "h2",
  intro = "Un e-mail suffit : nous vous écrivons quand un nouveau bien entre au registre.",
}: {
  Titre?: "h2" | "h3";
  intro?: string;
}) {
  const [ouvert, setOuvert] = useState(false);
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
  } = useFormulaireContact({ objet: "autre", message: TETE, bien: null });
  const { base, id, attrs, liste } = useIds();
  const titreId = `${base}-titre`;
  const deplie = ouvert || summary || Object.values(errors).some(Boolean);

  if (envoye) return <Merci Titre={Titre} email={values.email} />;

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!deplie) {
          // Premier appui : on déplie, le prénom prend le focus.
          e.preventDefault();
          setOuvert(true);
          requestAnimationFrame(() =>
            document.getElementById(id("firstName"))?.focus(),
          );
          return;
        }
        onSubmit(e);
      }}
      noValidate
      className={`${f.form} ${f.alerte}`}
      aria-busy={pending || undefined}
      aria-labelledby={titreId}
    >
      <div className={f.alerteTete}>
        <Titre id={titreId} className={f.titre}>
          Prévenez-moi des prochains biens
        </Titre>
        <p className={f.consigne}>{intro}</p>
      </div>

      {summary ? (
        <Resume erreurs={liste(errors)} attempt={summaryAttempt} />
      ) : null}

      <input type="hidden" name="objet" value="autre" />
      <input type="hidden" name="propertyReference" value="" />
      <input type="hidden" name="message" value={values.message} />
      <input type="hidden" name="page" value={page} />
      <input type="hidden" name="referer" value={referer} />
      <Piege />

      <div className={f.alerteLigne}>
        <Ligne
          htmlFor={id("email")}
          label="Votre e-mail"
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
            onFocus={() => setOuvert(true)}
            onChange={(e) => {
              setOuvert(true);
              update("email", e.currentTarget.value);
            }}
          />
        </Ligne>
        {deplie ? null : (
          <button type="submit" className={s.btnLigne}>
            Me prévenir
          </button>
        )}
      </div>

      {deplie ? (
        <div className={`${f.alerteSuite} ${s.apparait}`}>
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
          <Ligne
            htmlFor={id("message")}
            label="Ce que vous cherchez"
            optional
            aide="Par exemple : trois pièces à Asnières, avec un extérieur."
            aideId={`${id("message")}-aide`}
            erreur={errors.message}
            erreurId={`${id("message")}-erreur`}
          >
            <input
              id={id("message")}
              aria-describedby={`${id("message")}-aide`}
              className={f.champ}
              maxLength={MAX_LIBRE}
              value={libre}
              onChange={(e) => {
                setLibre(e.currentTarget.value);
                update("message", composer(e.currentTarget.value));
              }}
            />
          </Ligne>
          <Accord
            inputProps={attrs(champ, "rgpd", errors)}
            checked={values.rgpd}
            onChange={(c) => update("rgpd", c)}
            erreur={errors.rgpd}
            erreurId={`${id("rgpd")}-erreur`}
            pour="vous écrire au sujet des biens à venir"
          />
          {failed ? <Echec /> : null}
          <div className={f.envoi}>
            <button
              type="submit"
              className={s.btnLigne}
              aria-disabled={pending}
              onPointerDown={appuiEnvoi}
            >
              {pending ? "Envoi en cours…" : "Me prévenir"}
            </button>
          </div>
        </div>
      ) : null}
    </form>
  );
}

function Merci({ Titre, email }: { Titre: "h2" | "h3"; email: string }) {
  const titre = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titre.current?.focus();
  }, []);
  return (
    <div className={`${f.alerte} ${f.merci} ${s.apparait}`}>
      <Titre ref={titre} tabIndex={-1} className={f.titre}>
        Votre demande est bien arrivée au cabinet.
      </Titre>
      <p>
        Nous vous écrirons à <b>{email.trim()}</b>.
      </p>
    </div>
  );
}
