"use client";

// Pièces communes des formulaires de la Vitrine (visite, alerte, contact) :
// une ligne de champ (étiquette, aide, erreur), le résumé d'erreurs qui prend
// le focus, l'accord RGPD, la confirmation. Les identifiants et
// `aria-describedby` viennent du crochet du socle (`champ(...)`).
import Link from "next/link";
import { type ReactNode, useEffect, useId, useRef } from "react";
import { agency } from "@/lib/agency";
import type { Champ, Erreurs } from "@/socle/contact/sujets";
import { ID } from "@/socle/contact/useFormulaireContact";
import b from "../base.module.css";
import { liens } from "../liens";
import f from "./formulaires.module.css";

export function Ligne({
  field,
  label,
  optional = false,
  aide,
  errors,
  className,
  children,
}: {
  field: Champ;
  label: string;
  optional?: boolean;
  /** Aide sous l'étiquette ; son id est celui qu'attend le socle. */
  aide?: ReactNode;
  errors: Erreurs;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`${f.ligne} ${className ?? ""}`}
      data-erreur={errors[field] ? "" : undefined}
    >
      <label htmlFor={ID[field]} className={f.label}>
        {label}
        {optional ? <span className={f.facultatif}> facultatif</span> : null}
      </label>
      {aide ? (
        <span id={`${ID[field]}-aide`} className={f.aide}>
          {aide}
        </span>
      ) : null}
      {children}
      <Erreur id={`${ID[field]}-erreur`} message={errors[field]} />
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
  const titreId = useId();
  // biome-ignore lint/correctness/useExhaustiveDependencies: le focus est repris à chaque tentative refusée.
  useEffect(() => {
    ref.current?.focus();
  }, [attempt]);
  const n = erreurs.length;
  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-labelledby={titreId}
      className={f.resume}
    >
      <h3 id={titreId}>
        {n === 1
          ? "Une information à corriger."
          : `${n} informations à corriger.`}
      </h3>
      <ul>
        {erreurs.map((e) => (
          <li key={e.id}>
            <a className={b.u} href={`#${e.id}`}>
              {e.message}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Accord({
  checked,
  onChange,
  attrs,
  errors,
  pour,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  attrs: Record<string, unknown>;
  errors: Erreurs;
  /** « répondre à votre message », « organiser la visite »… */
  pour: string;
}) {
  return (
    <div className={f.accord}>
      <input
        {...attrs}
        type="checkbox"
        name="rgpd"
        value="on"
        aria-required
        checked={checked}
        onChange={(e) => onChange(e.currentTarget.checked)}
      />
      <label htmlFor={ID.rgpd}>
        Vous acceptez que le {agency.name} utilise ces informations pour {pour}.
        Elles ne sont ni cédées ni utilisées à d’autres fins (voir notre{" "}
        <Link className={b.u} href={liens.confidentialite}>
          politique de confidentialité
        </Link>
        ).
      </label>
      <Erreur id={`${ID.rgpd}-erreur`} message={errors.rgpd} />
    </div>
  );
}

/** Échec de l'API : la saisie est conservée, le téléphone est donné. */
export function Echec() {
  return (
    <div role="alert" className={f.alerte}>
      Votre demande n’a pas pu être envoyée. Ce que vous avez écrit est conservé
      : réessayez dans un instant, ou appelez-nous au{" "}
      <a className={`${b.u} ${b.num} ${f.nowrap}`} href={agency.phone.href}>
        {agency.phone.display}
      </a>
      .
    </div>
  );
}

/** Confirmation en place, focus sur son titre. Aucun délai annoncé. */
export function Merci({
  titre,
  children,
  fermer,
}: {
  titre: string;
  children?: ReactNode;
  fermer?: () => void;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <div className={f.merci}>
      <h3 ref={ref} tabIndex={-1}>
        {titre}
      </h3>
      <p>
        Nous vous répondons par e-mail, ou par téléphone si vous nous avez
        laissé votre numéro. Pour une question pressante, appelez-nous au{" "}
        <a className={`${b.u} ${b.num} ${f.nowrap}`} href={agency.phone.href}>
          {agency.phone.display}
        </a>
        .
      </p>
      {children}
      {fermer ? (
        <button
          type="button"
          className={`${b.btn} ${b.contour}`}
          onClick={fermer}
        >
          Fermer
        </button>
      ) : null}
    </div>
  );
}
