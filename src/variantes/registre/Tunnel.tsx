"use client";

// Tunnel d'estimation du Registre : six questions, une par écran, dessinées
// comme des lignes du registre (choix en lignes à filet, numéro en tête).
// Plus sobre que la Galerie : pas de saisie automatique de l'adresse, pas de
// récapitulatif à côté ; un simple rappel des réponses au-dessus du formulaire.
// Tout le comportement vient de `useTunnelEstimation` (brouillon, historique
// `?question=n`, focus, avance au clic, envoi par `submitEstimation`).
import Link from "next/link";
import { type ReactNode, useEffect, useRef } from "react";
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
  QUESTIONS,
  TOTAL,
  useTunnelEstimation,
} from "@/socle/estimation/useTunnelEstimation";
import { ETATS, etatLabel } from "@/socle/vendre";
import { liensDe } from "@/socle/versions";
import s from "./base.module.css";
import f from "./formulaires/formulaires.module.css";
import t from "./tunnel.module.css";
import { RACINE } from "./types";

const liens = liensDe(RACINE);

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
      <span id={`${fieldId(field)}-erreur`} className={f.erreur}>
        {errors[field]}
      </span>
    ) : null;

  const rappel = [
    state.propertyType ? PROPERTY_TYPE_LABELS[state.propertyType] : "",
    placeLabel(state),
    [formatSurface(state.surface), formatRooms(state.rooms)]
      .filter(Boolean)
      .join(", "),
    etatLabel(state.condition),
    echeanceLabel(echeance),
  ].filter((x) => x.trim() !== "");

  return (
    <div className={t.tunnel}>
      <div className={t.progres} ref={haut}>
        <p className={`${s.cap} ${s.num}`}>
          Question {q} sur {TOTAL}
        </p>
        <div className={t.traits} aria-hidden>
          {Array.from({ length: TOTAL }, (_, k) => (
            <i key={`trait-${k + 1}`} data-fait={k < q || undefined} />
          ))}
        </div>
        {commence ? (
          <button
            type="button"
            className={`${s.u} ${t.lien}`}
            onClick={recommencer}
          >
            Recommencer
          </button>
        ) : null}
      </div>
      <output className={t.repris}>
        {repris
          ? "Nous avons repris vos réponses là où vous les aviez laissées."
          : ""}
      </output>
      {rappel.length ? (
        <p className={`${t.rappel} ${s.num}`}>
          <span className={s.sr}>Vos réponses : </span>
          {rappel.join(", ")}
        </p>
      ) : null}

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
          {QUESTIONS[q]}
        </h2>
        <p id="estimer-aide" className={f.consigne} style={{ margin: 0 }}>
          {AIDES[q]}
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
              onChange={(v) =>
                update({ propertyType: v as EstimationPropertyType })
              }
              onPick={() => avancer(1)}
              error={err("propertyType")}
              describedBy={describedBy("propertyType")}
            />
            <p className={f.aide}>
              Un terrain, un local, un immeuble ? Appelez-nous au{" "}
              <a
                className={`${s.u} ${s.num} ${s.nowrap}`}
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
                className={f.champ}
                autoComplete="street-address"
                maxLength={LIMITS.address}
                value={state.address}
                aria-invalid={errors.address ? true : undefined}
                aria-describedby={describedBy("address")}
                onChange={(e) => update({ address: e.target.value })}
              />
            </Champ>
            <div className={f.deux}>
              <Champ
                field="postalCode"
                label="Code postal"
                error={err("postalCode")}
              >
                <input
                  id={fieldId("postalCode")}
                  name="postalCode"
                  className={`${f.champ} ${s.num}`}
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
              <Champ field="city" label="Commune" optional error={err("city")}>
                <input
                  id={fieldId("city")}
                  name="city"
                  className={f.champ}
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
            >
              <input
                id={fieldId("surface")}
                name="surface"
                className={`${f.champ} ${f.court} ${s.num}`}
                inputMode="decimal"
                aria-required
                value={state.surface}
                aria-invalid={errors.surface ? true : undefined}
                aria-describedby={describedBy("surface")}
                onChange={(e) => update({ surface: e.target.value })}
              />
            </Champ>
            <fieldset
              className={f.groupe}
              aria-describedby={describedBy("rooms")}
            >
              <legend className={f.label}>Nombre de pièces</legend>
              <div className={f.cases}>
                {ROOMS.map((value) => (
                  <label key={value} className={f.caseChoix}>
                    <input
                      type="radio"
                      name="rooms"
                      value={value}
                      checked={state.rooms === value}
                      aria-invalid={errors.rooms ? true : undefined}
                      onChange={() => update({ rooms: value as Rooms })}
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
            onChange={(v) => update({ condition: v as Condition })}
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
            onChange={(v) => {
              setEcheance(v as Echeance);
              effacerErreur("echeance");
            }}
            onPick={() => avancer(5)}
            error={err("echeance")}
            describedBy={describedBy("echeance")}
          />
        ) : null}

        {q === 6 ? (
          <div className={t.champs}>
            <div className={f.deux}>
              <Champ field="firstName" label="Prénom" error={err("firstName")}>
                <input
                  id={fieldId("firstName")}
                  name="firstName"
                  className={f.champ}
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
                  className={f.champ}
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
            <div className={f.deux}>
              <Champ field="email" label="E-mail" error={err("email")}>
                <input
                  id={fieldId("email")}
                  name="email"
                  type="email"
                  className={f.champ}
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
                  className={`${f.champ} ${s.num}`}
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
              label="Un mot à ajouter"
              optional
              error={err("message")}
            >
              <textarea
                id={fieldId("message")}
                name="message"
                rows={3}
                className={`${f.champ} ${f.zone}`}
                maxLength={LIMITS.message}
                value={state.message}
                aria-invalid={errors.message ? true : undefined}
                aria-describedby={describedBy("message")}
                onChange={(e) => update({ message: e.target.value })}
              />
            </Champ>
            <div className={f.accord}>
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
                Vous acceptez que le {agency.name} utilise ces informations pour
                vous recontacter au sujet de cette estimation. Elles ne sont ni
                cédées ni utilisées à d’autres fins (
                <Link className={s.u} href={liens.confidentialite}>
                  confidentialité
                </Link>
                ).
              </label>
              {err("rgpd")}
            </div>
            <div aria-hidden="true" className={f.piege}>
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

        <div
          role="alert"
          className={failed && q === TOTAL ? f.echec : undefined}
        >
          {failed && q === TOTAL ? MESSAGES.sendFailed : null}
        </div>

        <div className={f.envoi}>
          <button
            type="submit"
            className={s.btn}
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
              className={`${s.u} ${t.lien}`}
              onClick={() => window.history.back()}
            >
              Question précédente
            </button>
          ) : (
            <Link className={s.u} href={liens.vendre}>
              Revenir à la page Vendre
            </Link>
          )}
        </div>
      </form>
    </div>
  );
}

/** Choix exclusif en lignes : radios natifs, la ligne entière est cliquable.
 * Au pointeur, le choix fait avancer ; au clavier, Entrée passe à la suite. */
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
          <span className={`${t.numero} ${s.num}`} aria-hidden>
            {String(n + 1).padStart(2, "0")}
          </span>
          <span className={t.libelle}>{option.label}</span>
          {option.aide ? (
            <span className={t.precision}>{option.aide}</span>
          ) : null}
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
  children,
}: {
  field: Field;
  label: string;
  optional?: boolean;
  error: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={f.ligne}>
      <label htmlFor={fieldId(field)} className={f.label}>
        {label}
        {optional ? <span className={f.facultatif}> facultatif</span> : null}
      </label>
      {children}
      {error}
    </div>
  );
}

function Confirmation({ state }: { state: EstimationState }) {
  const titre = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo({ top: 0 });
    titre.current?.focus();
  }, []);
  return (
    <div className={`${t.tunnel} ${f.merci} ${s.apparait}`}>
      <h2 ref={titre} tabIndex={-1} className={t.question}>
        Votre demande est bien arrivée.
      </h2>
      <p>
        Merci, {state.firstName.trim()}. Un e-mail de confirmation vient de vous
        être envoyé à <b>{normalizeEmail(state.email)}</b>. Nous vous
        recontactons pour convenir d’une visite du bien.
      </p>
      <p>
        Une question d’ici là ? Appelez-nous au{" "}
        <a className={`${s.u} ${s.num} ${s.nowrap}`} href={agency.phone.href}>
          {agency.phone.display}
        </a>
        .
      </p>
      <p className={f.envoi}>
        <Link className={s.u} href={liens.biens}>
          Voir les biens du registre
        </Link>
        <Link className={s.u} href={liens.vendre}>
          Revenir à la page Vendre
        </Link>
      </p>
    </div>
  );
}
