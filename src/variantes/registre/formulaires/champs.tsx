"use client";

// Pièces communes des formulaires du Registre (visite, alerte, contact).
// Le comportement vient du socle (`useFormulaireContact`) ; ici, seulement le
// dessin et des identifiants propres à chaque formulaire : la page peut en
// porter plusieurs à la fois (visite et alerte dans le panneau, alerte sous
// le registre), sans identifiant en double.
import Link from "next/link";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { agency } from "@/lib/agency";
import { HONEYPOT_FIELD, STARTED_AT_FIELD } from "@/lib/forms/spam";
import type { Champ, Erreurs } from "@/socle/contact/sujets";
import { liensDe } from "@/socle/versions";
import s from "../base.module.css";
import { RACINE } from "../types";
import f from "./formulaires.module.css";

const liens = liensDe(RACINE);

const ORDRE: Champ[] = [
  "objet",
  "propertyReference",
  "firstName",
  "lastName",
  "email",
  "phone",
  "message",
  "rgpd",
];

/** Identifiants d'un formulaire : `<préfixe>-<champ>`, ses aides, ses erreurs. */
export function useIds(aides: readonly Champ[] = []) {
  const base = useId().replace(/[^\w-]/g, "");
  const id = (field: Champ) => `${base}-${field}`;
  const describedBy = (field: Champ, errors: Erreurs) =>
    [
      aides.includes(field) ? `${id(field)}-aide` : null,
      errors[field] ? `${id(field)}-erreur` : null,
    ]
      .filter(Boolean)
      .join(" ") || undefined;
  /** Les attributs du socle (`champ`), avec nos identifiants. */
  const attrs = (
    champ: (field: Champ) => Record<string, unknown>,
    field: Champ,
    errors: Erreurs,
  ) => ({
    ...champ(field),
    id: id(field),
    "aria-describedby": describedBy(field, errors),
  });
  const liste = (errors: Erreurs) =>
    ORDRE.flatMap((field) => {
      const message = errors[field];
      return message ? [{ id: id(field), message }] : [];
    });
  return { base, id, attrs, liste };
}

export function Ligne({
  htmlFor,
  label,
  optional = false,
  aide,
  aideId,
  erreur,
  erreurId,
  className,
  children,
}: {
  htmlFor: string;
  label: ReactNode;
  optional?: boolean;
  aide?: ReactNode;
  aideId?: string;
  erreur?: string;
  erreurId: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`${f.ligne} ${className ?? ""}`}
      data-erreur={erreur ? "" : undefined}
    >
      <label htmlFor={htmlFor} className={f.label}>
        {label}
        {optional ? <span className={f.facultatif}> facultatif</span> : null}
      </label>
      {children}
      {aide ? (
        <span id={aideId} className={f.aide}>
          {aide}
        </span>
      ) : null}
      <Erreur id={erreurId} message={erreur} />
    </div>
  );
}

export function Erreur({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <span id={id} className={f.erreur}>
      {message}
    </span>
  );
}

/** Résumé des erreurs : prend le focus à chaque envoi refusé. */
export function Resume({
  erreurs,
  attempt,
}: {
  erreurs: { id: string; message: string }[];
  attempt: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const titleId = useId();
  const count = erreurs.length;

  // biome-ignore lint/correctness/useExhaustiveDependencies: le focus est repris à chaque tentative refusée.
  useEffect(() => {
    ref.current?.focus();
  }, [attempt]);

  if (count === 0) return null;
  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-labelledby={titleId}
      className={f.resume}
    >
      <p id={titleId}>
        {count === 1
          ? "Une information à corriger :"
          : `${count} informations à corriger :`}
      </p>
      <ul>
        {erreurs.map((e) => (
          <li key={e.id}>
            <a className={s.u} href={`#${e.id}`}>
              {e.message}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Anti-spam (doc 04 §3.5) : le champ piège et l'heure d'affichage, comme
 * `components/forms/Honeypot`, avec un identifiant propre au formulaire.
 */
export function Piege() {
  const id = useId();
  const [startedAt, setStartedAt] = useState(() => String(Date.now()));
  useEffect(() => {
    setStartedAt(String(Date.now()));
  }, []);
  return (
    <>
      <div aria-hidden="true" className={f.piege}>
        <label htmlFor={id}>Ne pas remplir ce champ</label>
        <input
          id={id}
          name={HONEYPOT_FIELD}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>
      <input
        type="hidden"
        name={STARTED_AT_FIELD}
        value={startedAt}
        suppressHydrationWarning
      />
    </>
  );
}

/** Case d'accord (RGPD), obligatoire. */
export function Accord({
  inputProps,
  checked,
  onChange,
  erreur,
  erreurId,
  pour,
}: {
  inputProps: Record<string, unknown> & { id: string };
  checked: boolean;
  onChange: (checked: boolean) => void;
  erreur?: string;
  erreurId: string;
  /** « répondre à votre demande de visite » */
  pour: string;
}) {
  return (
    <div className={f.accord} data-erreur={erreur ? "" : undefined}>
      <input
        {...inputProps}
        type="checkbox"
        name="rgpd"
        value="on"
        aria-required
        checked={checked}
        onChange={(e) => onChange(e.currentTarget.checked)}
      />
      <label htmlFor={inputProps.id}>
        Vous acceptez que le {agency.name} utilise ces informations pour {pour}.
        Elles ne sont ni cédées ni utilisées à d’autres fins (
        <Link className={s.u} href={liens.confidentialite}>
          confidentialité
        </Link>
        ).
      </label>
      <Erreur id={erreurId} message={erreur} />
    </div>
  );
}

/** Échec de l'API : la saisie est conservée, le téléphone est donné. */
export function Echec() {
  return (
    <div role="alert" className={f.echec}>
      Votre message n’a pas pu être envoyé. Ce que vous avez écrit est conservé
      : réessayez dans un instant, ou appelez-nous au{" "}
      <a className={`${s.u} ${s.num} ${s.nowrap}`} href={agency.phone.href}>
        {agency.phone.display}
      </a>
      .
    </div>
  );
}

/** Horaires du cabinet, en lignes courtes (confirmations). */
export function Horaires() {
  return (
    <dl className={`${f.horaires} ${s.num}`}>
      {agency.hours.map((h) => (
        <div key={h.days}>
          <dt>{h.days}</dt>
          <dd>{h.time}</dd>
        </div>
      ))}
    </dl>
  );
}
