"use client";

// « Prévenez-moi du prochain bien » : avec une dizaine de biens, l'acheteur
// qui ne trouve pas aujourd'hui est le contact de demain. Faute d'objet
// « alerte » dans le socle, la demande part en « Autre demande » avec un
// message structuré (premier mot : « Prévenez-moi »), que l'agent lit tel quel.
import { useState } from "react";
import { Honeypot } from "@/components/forms/Honeypot";
import { ID, useFormulaireContact } from "@/socle/contact/useFormulaireContact";
import b from "../base.module.css";
import { ALERTE_BASE, messageAlerte } from "../liens";
import { Accord, Echec, Ligne, Merci, Resume } from "./champs";
import f from "./formulaires.module.css";

export function FormAlerte({ fermer }: { fermer: () => void }) {
  const [recherche, setRecherche] = useState("");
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
    objet: "autre",
    message: ALERTE_BASE,
    bien: null,
  });

  if (envoye) {
    return <Merci titre="C’est noté." fermer={fermer} />;
  }

  return (
    <form
      action={formAction}
      onSubmit={onSubmit}
      noValidate
      className={f.form}
      aria-busy={pending || undefined}
    >
      <p className={f.chapo}>
        Dites-nous ce que vous cherchez : nous vous écrivons quand un bien qui
        pourrait vous convenir entre en vitrine.
      </p>

      {summary ? <Resume erreurs={liste} attempt={summaryAttempt} /> : null}

      <input type="hidden" name="objet" value="autre" />
      <input type="hidden" name="message" value={values.message} />
      <input type="hidden" name="page" value={page} />
      <input type="hidden" name="referer" value={referer} />
      <Honeypot />

      <Ligne
        field="message"
        label="Ce que vous cherchez"
        optional
        aide="Par exemple : un 3 pièces à Asnières, avec un extérieur."
        errors={errors}
      >
        <textarea
          id={ID.message}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={`${ID.message}-aide${errors.message ? ` ${ID.message}-erreur` : ""}`}
          className={`${f.champ} ${f.zone}`}
          rows={2}
          maxLength={400}
          value={recherche}
          onChange={(e) => {
            const t = e.currentTarget.value;
            setRecherche(t);
            update("message", messageAlerte(t));
          }}
        />
      </Ligne>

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
          aide="Si vous préférez un appel."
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

      <Accord
        checked={values.rgpd}
        onChange={(v) => update("rgpd", v)}
        attrs={champ("rgpd")}
        errors={errors}
        pour="vous prévenir des biens mis en vente"
      />

      {failed ? <Echec /> : null}

      <div className={f.envoi}>
        <button
          type="submit"
          className={b.btn}
          aria-disabled={pending}
          onPointerDown={appuiEnvoi}
        >
          {pending ? "Envoi en cours…" : "Être prévenu"}
        </button>
      </div>
    </form>
  );
}
