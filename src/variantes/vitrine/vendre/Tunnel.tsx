"use client";

// Tunnel d'estimation de la Vitrine : le comportement entier vient du socle
// (`useTunnelEstimation` : validation, brouillon, historique, focus, envoi) ;
// ici, seulement le dessin. Une question par écran, une colonne étroite, la
// progression en six traits, vos réponses rappelées en petit à côté. Aucun
// prix promis sans visite.
import Link from "next/link";
import { type ReactNode, useEffect, useRef } from "react";
import { fr } from "@/components/owners/typo";
import { agency } from "@/lib/agency";
import {
  ECHEANCES,
  type Echeance,
  echeanceLabel,
} from "@/lib/estimation/echeance";
import { placeLabel } from "@/lib/estimation/recap";
import {
  type Condition,
  type EstimationPropertyType,
  type EstimationState,
  formatRooms,
  formatSurface,
  LIMITS,
  PROPERTY_TYPE_LABELS,
  PROPERTY_TYPES,
  ROOMS,
  type Rooms,
} from "@/lib/forms/estimation-schema";
import { HONEYPOT_FIELD } from "@/lib/forms/spam";
import { MESSAGES, normalizeEmail } from "@/lib/forms/validators";
import {
  AIDES,
  type ChampTunnel as Field,
  fieldId,
  NUMEROS,
  QUESTIONS,
  TOTAL,
  useTunnelEstimation,
} from "@/socle/estimation/useTunnelEstimation";
import { ETATS, etatLabel } from "@/socle/vendre";
import b from "../base.module.css";
import { liens } from "../liens";
import t from "./tunnel.module.css";

export function Tunnel() {
  const {
    q,
    state,
    echeance,
    errors,
    repris,
    sent,
    busy,
    failed,
    commence,
    haut,
    titre,
    update,
    setEcheance,
    effacerErreur,
    avancer,
    recommencer,
    onSubmit,
    describedBy,
  } = useTunnelEstimation();

  if (sent) return <Confirmation state={sent} />;

  const err = (field: Field) =>
    errors[field] ? (
      <p id={`${fieldId(field)}-erreur`} className={t.erreur}>
        {errors[field]}
      </p>
    ) : null;

  return (
    <div className={`${b.w} ${t.tunnel}`}>
      <div className={t.colonne}>
        {/* Le h1 regroupe le surtitre et la phrase d'introduction, comme sur
            /biens et /contact ; les questions du tunnel restent des h2. */}
        <h1 className={t.titre}>
          <span className={t.h1}>Faire estimer votre bien</span>
          {q === 1 && !repris ? (
            <>
              <span className={b.sr}>. </span>
              <span className={t.intro}>
                {fr(
                  "Six questions, deux minutes. Nous vous rappelons pour convenir d'une visite : un prix sérieux demande de voir le bien. Sans engagement.",
                )}
              </span>
            </>
          ) : null}
        </h1>

        <div className={t.progres} ref={haut}>
          <div className={t.traits} aria-hidden="true">
            {NUMEROS.map((n) => (
              <i key={n} data-fait={n <= q || undefined} />
            ))}
          </div>
          <div className={t.etat}>
            <p className={b.num}>
              Question {q}&nbsp;sur&nbsp;{TOTAL}
            </p>
            {commence ? (
              <button type="button" className={b.u} onClick={recommencer}>
                Recommencer
              </button>
            ) : null}
          </div>
          <output className={t.repris}>
            {repris
              ? "Nous avons repris vos réponses là où vous les aviez laissées."
              : ""}
          </output>
        </div>

        <form
          noValidate
          onSubmit={onSubmit}
          aria-labelledby="estimer-question"
          aria-describedby="estimer-aide"
          className={t.form}
        >
          <h2
            id="estimer-question"
            ref={titre}
            tabIndex={-1}
            className={t.question}
            key={q}
          >
            {fr(QUESTIONS[q])}
          </h2>
          <p id="estimer-aide" className={t.consigne}>
            {fr(AIDES[q])}
          </p>

          {q === 1 ? (
            <>
              <Choix
                name="propertyType"
                options={PROPERTY_TYPES.map((value) => ({
                  value,
                  label: PROPERTY_TYPE_LABELS[value],
                }))}
                value={state.propertyType}
                onChange={(value) =>
                  update({ propertyType: value as EstimationPropertyType })
                }
                onPick={() => avancer(1)}
                error={err("propertyType")}
                describedBy={describedBy("propertyType")}
              />
              <p className={t.note}>
                Un terrain, un local, un immeuble&#8239;? Appelez-nous au{" "}
                <a
                  className={`${b.u} ${b.num} ${t.nowrap}`}
                  href={agency.phone.href}
                >
                  {agency.phone.display}
                </a>
                .
              </p>
            </>
          ) : null}

          {q === 2 ? (
            <div className={t.champs}>
              <Champ
                field="address"
                label="Adresse"
                optional
                error={err("address")}
              >
                <input
                  id={fieldId("address")}
                  name="address"
                  autoComplete="street-address"
                  maxLength={LIMITS.address}
                  value={state.address}
                  aria-invalid={errors.address ? true : undefined}
                  aria-describedby={describedBy("address")}
                  onChange={(e) => update({ address: e.target.value })}
                />
              </Champ>
              <div className={t.ligne}>
                <Champ
                  field="postalCode"
                  label="Code postal"
                  error={err("postalCode")}
                  className={t.cp}
                >
                  <input
                    id={fieldId("postalCode")}
                    name="postalCode"
                    autoComplete="postal-code"
                    inputMode="numeric"
                    maxLength={5}
                    aria-required
                    value={state.postalCode}
                    aria-invalid={errors.postalCode ? true : undefined}
                    aria-describedby={describedBy("postalCode")}
                    onChange={(e) => update({ postalCode: e.target.value })}
                  />
                </Champ>
                <Champ
                  field="city"
                  label="Commune"
                  optional
                  error={err("city")}
                >
                  <input
                    id={fieldId("city")}
                    name="city"
                    autoComplete="address-level2"
                    maxLength={LIMITS.city}
                    value={state.city}
                    aria-invalid={errors.city ? true : undefined}
                    aria-describedby={describedBy("city")}
                    onChange={(e) => update({ city: e.target.value })}
                  />
                </Champ>
              </div>
            </div>
          ) : null}

          {q === 3 ? (
            <div className={t.champs}>
              <Champ
                field="surface"
                label="Surface habitable, en m²"
                error={err("surface")}
                className={t.cp}
              >
                <input
                  id={fieldId("surface")}
                  name="surface"
                  inputMode="decimal"
                  aria-required
                  value={state.surface}
                  aria-invalid={errors.surface ? true : undefined}
                  aria-describedby={describedBy("surface")}
                  onChange={(e) => update({ surface: e.target.value })}
                />
              </Champ>
              <fieldset
                className={t.groupe}
                aria-describedby={describedBy("rooms")}
              >
                <legend>Nombre de pièces</legend>
                <div className={t.pastilles}>
                  {ROOMS.map((value) => (
                    <label key={value} className={t.pastille}>
                      <input
                        type="radio"
                        name="rooms"
                        value={value}
                        id={value === ROOMS[0] ? fieldId("rooms") : undefined}
                        checked={state.rooms === value}
                        onChange={() => update({ rooms: value as Rooms })}
                        aria-invalid={errors.rooms ? true : undefined}
                      />
                      <span>{value === "5+" ? "5 ou plus" : value}</span>
                    </label>
                  ))}
                </div>
                {err("rooms")}
              </fieldset>
            </div>
          ) : null}

          {q === 4 ? (
            <Choix
              name="condition"
              options={ETATS}
              value={state.condition}
              onChange={(value) => update({ condition: value as Condition })}
              onPick={() => avancer(4)}
              error={err("condition")}
              describedBy={describedBy("condition")}
            />
          ) : null}

          {q === 5 ? (
            <Choix
              name="echeance"
              options={ECHEANCES}
              value={echeance}
              onChange={(value) => {
                setEcheance(value as Echeance);
                effacerErreur("echeance");
              }}
              onPick={() => avancer(5)}
              error={err("echeance")}
              describedBy={describedBy("echeance")}
            />
          ) : null}

          {q === 6 ? (
            <div className={t.champs}>
              <div className={t.ligne}>
                <Champ
                  field="firstName"
                  label="Prénom"
                  error={err("firstName")}
                >
                  <input
                    id={fieldId("firstName")}
                    name="firstName"
                    autoComplete="given-name"
                    maxLength={LIMITS.name}
                    aria-required
                    value={state.firstName}
                    aria-invalid={errors.firstName ? true : undefined}
                    aria-describedby={describedBy("firstName")}
                    onChange={(e) => update({ firstName: e.target.value })}
                  />
                </Champ>
                <Champ field="lastName" label="Nom" error={err("lastName")}>
                  <input
                    id={fieldId("lastName")}
                    name="lastName"
                    autoComplete="family-name"
                    maxLength={LIMITS.name}
                    aria-required
                    value={state.lastName}
                    aria-invalid={errors.lastName ? true : undefined}
                    aria-describedby={describedBy("lastName")}
                    onChange={(e) => update({ lastName: e.target.value })}
                  />
                </Champ>
              </div>
              <div className={t.ligne}>
                <Champ field="email" label="E-mail" error={err("email")}>
                  <input
                    id={fieldId("email")}
                    name="email"
                    type="email"
                    autoComplete="email"
                    aria-required
                    value={state.email}
                    aria-invalid={errors.email ? true : undefined}
                    aria-describedby={describedBy("email")}
                    onChange={(e) => update({ email: e.target.value })}
                  />
                </Champ>
                <Champ
                  field="phone"
                  label="Téléphone"
                  optional
                  error={err("phone")}
                >
                  <input
                    id={fieldId("phone")}
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={state.phone}
                    aria-invalid={errors.phone ? true : undefined}
                    aria-describedby={describedBy("phone")}
                    onChange={(e) => update({ phone: e.target.value })}
                  />
                </Champ>
              </div>
              <Champ
                field="message"
                label="Un mot à ajouter ?"
                optional
                error={err("message")}
              >
                <textarea
                  id={fieldId("message")}
                  name="message"
                  rows={3}
                  maxLength={LIMITS.message}
                  value={state.message}
                  aria-invalid={errors.message ? true : undefined}
                  aria-describedby={describedBy("message")}
                  onChange={(e) => update({ message: e.target.value })}
                />
              </Champ>
              <div className={t.accord}>
                <input
                  id={fieldId("rgpd")}
                  name="rgpd"
                  type="checkbox"
                  checked={state.rgpd}
                  aria-required
                  aria-invalid={errors.rgpd ? true : undefined}
                  aria-describedby={describedBy("rgpd")}
                  onChange={(e) => update({ rgpd: e.target.checked })}
                />
                <label htmlFor={fieldId("rgpd")}>
                  Vous acceptez que le {agency.name} utilise ces informations
                  pour vous recontacter au sujet de cette estimation. Elles ne
                  sont ni cédées ni utilisées à d’autres fins (voir notre{" "}
                  <Link className={b.u} href={liens.confidentialite}>
                    politique de confidentialité
                  </Link>
                  ).
                </label>
                {err("rgpd")}
              </div>
              <div aria-hidden="true" className={t.piege}>
                <label htmlFor={HONEYPOT_FIELD}>Site web, ne pas remplir</label>
                <input
                  id={HONEYPOT_FIELD}
                  name={HONEYPOT_FIELD}
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  defaultValue=""
                />
              </div>
            </div>
          ) : null}

          <div className={t.alerte} role="alert">
            {failed && q === TOTAL ? <p>{MESSAGES.sendFailed}</p> : null}
          </div>

          <div className={t.actions}>
            <button
              type="submit"
              className={b.btn}
              disabled={q === TOTAL && busy}
              aria-busy={q === TOTAL && busy ? true : undefined}
            >
              {q < TOTAL
                ? "Continuer"
                : busy
                  ? "Envoi en cours…"
                  : "Envoyer ma demande"}
            </button>
            {q > 1 ? (
              <button
                type="button"
                className={b.u}
                onClick={() => window.history.back()}
              >
                Question précédente
              </button>
            ) : (
              <Link className={b.u} href={liens.vendre}>
                Revenir à la page Vendre
              </Link>
            )}
          </div>
        </form>
      </div>

      <aside className={t.recap} aria-label="Votre bien">
        <p className={b.rep}>Votre bien</p>
        <Recap state={state} echeance={echeance} />
      </aside>
    </div>
  );
}

/** Choix exclusif ; un choix fait au pointeur fait avancer, pas au clavier. */
function Choix({
  name,
  options,
  value,
  onChange,
  onPick,
  error,
  describedBy,
}: {
  name: string;
  options: readonly { value: string; label: string; aide?: string }[];
  value: string;
  onChange: (value: string) => void;
  onPick: () => void;
  error: ReactNode;
  describedBy?: string;
}) {
  const pointeur = useRef(0);
  return (
    <div
      role="radiogroup"
      aria-labelledby="estimer-question"
      aria-describedby={describedBy}
      className={t.choix}
    >
      {options.map((option, n) => (
        // biome-ignore lint/a11y/useKeyWithClickEvents: au clavier, le choix ne fait pas avancer (Entrée envoie l'écran)
        <label
          key={option.value}
          className={t.option}
          onPointerDown={() => {
            pointeur.current = Date.now();
          }}
          onClick={() => {
            if (Date.now() - pointeur.current > 1500) return;
            pointeur.current = 0;
            onChange(option.value);
            onPick();
          }}
        >
          <input
            type="radio"
            id={n === 0 ? fieldId(name as Field) : undefined}
            name={name}
            value={option.value}
            checked={value === option.value}
            aria-invalid={error ? true : undefined}
            onChange={() => onChange(option.value)}
          />
          <span>
            {option.label}
            {option.aide ? <small>{option.aide}</small> : null}
          </span>
        </label>
      ))}
      {error}
    </div>
  );
}

function Champ({
  field,
  label,
  optional = false,
  error,
  className,
  children,
}: {
  field: Field;
  label: string;
  optional?: boolean;
  error: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`${t.champ} ${className ?? ""}`}>
      <label htmlFor={fieldId(field)}>
        {fr(label)}
        {optional ? <span className={t.facultatif}> facultatif</span> : null}
      </label>
      {children}
      {error}
    </div>
  );
}

function Recap({
  state,
  echeance,
}: {
  state: EstimationState;
  echeance: Echeance;
}) {
  const lignes = [
    state.propertyType ? PROPERTY_TYPE_LABELS[state.propertyType] : "",
    state.address.trim(),
    placeLabel(state),
    [formatSurface(state.surface), formatRooms(state.rooms)]
      .filter(Boolean)
      .join(", "),
    etatLabel(state.condition),
    echeanceLabel(echeance),
  ].filter((l) => l.trim() !== "");
  if (!lignes.length)
    return <p className={t.recapVide}>Vos réponses s’inscrivent ici.</p>;
  return (
    <ul>
      {lignes.map((l) => (
        <li key={l}>{l}</li>
      ))}
    </ul>
  );
}

function Confirmation({ state }: { state: EstimationState }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo({ top: 0 });
    ref.current?.focus();
  }, []);
  return (
    <div className={`${b.w} ${t.tunnel}`}>
      <div className={t.colonne}>
        <p className={t.h1}>Faire estimer votre bien</p>
        <h1 ref={ref} tabIndex={-1} className={t.question}>
          Votre demande est bien arrivée.
        </h1>
        <p className={t.consigne}>
          Merci, {state.firstName.trim()}. Un e-mail de confirmation vient de
          vous être envoyé à {normalizeEmail(state.email)}. Nous vous
          recontactons pour convenir d’une visite.
        </p>
        <p className={t.actions}>
          <Link className={b.u} href={liens.accueil}>
            Voir les biens en vitrine
          </Link>
          <a className={`${b.u} ${b.num}`} href={agency.phone.href}>
            {agency.phone.display}
          </a>
        </p>
      </div>
    </div>
  );
}
