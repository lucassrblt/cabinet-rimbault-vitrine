"use client";

// Comportement du tunnel d'estimation, sans aucun style : six questions, une
// par écran, puis la confirmation (audit du site en ligne, §2.4). Chaque
// habillage (Galerie, futures variantes) dessine les questions à sa façon et
// branche ce crochet ; la logique, elle, ne se réécrit pas.
//
// Ce que le crochet garantit, quel que soit l'habillage :
// - état `EstimationState`, validation `validateEstimationStep`, envoi par la
//   Server Action `submitEstimation` (anti-spam, revalidation, `postEvaluation`) ;
//   l'échéance, hors de l'état, part à part (colonne `timeframe` de l'API) ;
// - brouillon de session (24 h, « Recommencer »), reprise à la première
//   question incomplète ;
// - chaque question est une entrée d'historique (`?question=n`) ; retour et
//   avance du navigateur jamais au-delà de la première question incomplète ;
// - à chaque question, la colonne (`haut`) remonte si besoin et le focus va au
//   titre (`titre`) ;
// - avance au clic sur les questions à choix unique (`avancer`), après une
//   courte pause pour que le choix se voie ;
// - un envoi en cours bloque tout second envoi.

import {
  type FormEvent,
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
import { ECHEANCE_FIELD, type Echeance } from "@/lib/estimation/echeance";
import {
  estimationStateToFormData,
  hasAnswers,
} from "@/lib/estimation/form-data";
import {
  INITIAL_RESULT,
  REFERER_FIELD,
  SENT_AT_FIELD,
} from "@/lib/estimation/result";
import {
  clearEstimation,
  loadEstimation,
  saveEstimation,
} from "@/lib/estimation/storage";
import {
  type EstimationErrors,
  type EstimationField,
  type EstimationState,
  emptyEstimationState,
  validateEstimationStep,
} from "@/lib/forms/estimation-schema";
import { HONEYPOT_FIELD, STARTED_AT_FIELD } from "@/lib/forms/spam";
import { submitEstimation } from "@/socle/actions/estimation";

export type Question = 1 | 2 | 3 | 4 | 5 | 6;
export type ChampTunnel = EstimationField | "echeance";
export type ErreursTunnel = Partial<Record<ChampTunnel, string>>;

export const TOTAL = 6;
export const NUMEROS = [1, 2, 3, 4, 5, 6] as const;

/** Pause entre le clic sur un choix et la question suivante : le choix se voit. */
const AVANCE_MS = 280;

export const QUESTIONS: Record<Question, string> = {
  1: "Quel bien souhaitez-vous vendre ?",
  2: "Où se trouve-t-il ?",
  3: "Quelle est sa surface, et combien a-t-il de pièces ?",
  4: "Dans quel état est-il ?",
  5: "Quand pensez-vous vendre ?",
  6: "Comment vous recontacter ?",
};

/** Phrase d'aide sous chaque question (tunnel de main, au ton du cabinet). */
export const AIDES: Record<Question, string> = {
  1: "Cela oriente notre comparaison avec les biens vendus près de chez vous.",
  2: "Nous nous appuyons sur les ventes récentes de la même rue ou du même secteur. L'adresse exacte reste confidentielle.",
  3: "La surface et le nombre de pièces sont les principaux facteurs de prix. Une surface approximative suffit.",
  4: "Votre impression suffit : nous le verrons ensemble.",
  5: "Aucun engagement à cette étape.",
  6: "Nous vous rappelons pour convenir d'une visite.",
};

/** Champs de chaque question, dans l'ordre de l'écran. */
const FIELDS: Record<Question, readonly ChampTunnel[]> = {
  1: ["propertyType"],
  2: ["address", "postalCode", "city"],
  3: ["surface", "rooms"],
  4: ["condition"],
  5: ["echeance"],
  6: ["firstName", "lastName", "email", "phone", "message", "rgpd"],
};

const ETAT_REQUIS = "Choisissez l’état qui s’en approche le plus.";
const ECHEANCE_REQUISE = "Choisissez une échéance, même approximative.";

/** Identifiant DOM d'un champ : partagé par l'habillage et le focus d'erreur. */
export const fieldId = (field: ChampTunnel) => `estimer-${field}`;

function questionOf(field: ChampTunnel): Question {
  for (const q of NUMEROS) {
    if (FIELDS[q].includes(field)) return q;
  }
  return 6;
}

/** Erreurs d'une question : la validation du site, ramenée à ses champs. */
function validate(
  q: Question,
  state: EstimationState,
  echeance: Echeance,
): ErreursTunnel {
  if (q === 4) return state.condition === "" ? { condition: ETAT_REQUIS } : {};
  if (q === 5) return echeance === "" ? { echeance: ECHEANCE_REQUISE } : {};
  const all: EstimationErrors = {
    ...validateEstimationStep(1, state),
    ...validateEstimationStep(2, state),
    ...validateEstimationStep(3, state),
    ...validateEstimationStep(4, state),
  };
  const errors: ErreursTunnel = {};
  for (const field of FIELDS[q]) {
    const message = all[field as EstimationField];
    if (message) errors[field] = message;
  }
  return errors;
}

function firstInvalid(state: EstimationState, echeance: Echeance): Question {
  for (const q of [1, 2, 3, 4, 5] as const) {
    if (Object.keys(validate(q, state, echeance)).length > 0) return q;
  }
  return 6;
}

function asQuestion(n: number): Question {
  return n >= 1 && n <= TOTAL ? (n as Question) : 1;
}

function questionFromUrl(): Question {
  return asQuestion(
    Number(new URLSearchParams(window.location.search).get("question")),
  );
}

function urlOf(q: Question): string {
  return q === 1 ? window.location.pathname : `?question=${q}`;
}

/** Page d'arrivée interne (chemin seul), sinon la page du tunnel. */
function internalReferrer(): string {
  try {
    if (document.referrer) {
      const url = new URL(document.referrer);
      if (url.origin === window.location.origin) return url.pathname;
    }
  } catch {}
  return window.location.pathname;
}

function reducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useTunnelEstimation() {
  const [q, setQ] = useState<Question>(1);
  const [state, setState] = useState<EstimationState>(() =>
    emptyEstimationState("ESTIMATION_VENTE"),
  );
  const [echeance, setEcheance] = useState<Echeance>("");
  const [errors, setErrors] = useState<ErreursTunnel>({});
  const [repris, setRepris] = useState(false);
  const [result, dispatch, pending] = useActionState(
    submitEstimation,
    INITIAL_RESULT,
  );
  const [sent, setSent] = useState<EstimationState | null>(null);
  // Garde synchrone contre le double clic (ref) et état d'envoi affiché
  // (state) : remettre la ref à zéro dans un effet ne redessine rien, et le
  // bouton restait « Envoi en cours… » après un échec de l'API.
  const sending = useRef(false);
  const [enCours, setEnCours] = useState(false);
  const lastAt = useRef(0);
  const meta = useRef({ startedAt: 0, referer: "" });
  const pret = useRef(false);
  const haut = useRef<HTMLDivElement>(null);
  const titre = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const avance = useRef<number | undefined>(undefined);
  const qActuelle = useRef<Question>(1);
  qActuelle.current = q;

  const update = (patch: Partial<EstimationState>) => {
    setState((prev) => ({ ...prev, ...patch }));
    // Une erreur corrigée disparaît dès la saisie.
    setErrors((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(patch)) delete next[key as ChampTunnel];
      return next;
    });
  };

  /** Une erreur corrigée disparaît dès le choix. */
  const effacerErreur = (field: ChampTunnel) =>
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });

  // Arrivée : brouillon de la session s'il y en a un (reprise à la question
  // où l'on s'était arrêté, jamais au-delà de la première incomplète), sinon
  // question 1. Horodatage anti-spam et page d'origine.
  useEffect(() => {
    const saved = loadEstimation();
    if (saved && (hasAnswers(saved.state) || saved.echeance !== "")) {
      // L'accord se redonne à chaque visite.
      const restored = { ...saved.state, rgpd: false };
      const target = Math.min(
        asQuestion(saved.question),
        firstInvalid(restored, saved.echeance),
      ) as Question;
      meta.current = {
        startedAt: saved.startedAt,
        referer: saved.referer || internalReferrer(),
      };
      setState(restored);
      setEcheance(saved.echeance);
      setQ(target);
      setRepris(true);
      window.history.replaceState(null, "", urlOf(target));
    } else {
      meta.current = { startedAt: Date.now(), referer: internalReferrer() };
      if (window.location.search)
        window.history.replaceState(null, "", window.location.pathname);
    }
    pret.current = true;
    return () => window.clearTimeout(avance.current);
  }, []);

  // Brouillon : chaque réponse est gardée dans la session (24 h au plus).
  useEffect(() => {
    if (!pret.current || sent) return;
    if (!hasAnswers(state) && echeance === "") return;
    saveEstimation({
      state: { ...state, rgpd: false },
      echeance,
      question: q,
      startedAt: meta.current.startedAt,
      referer: meta.current.referer,
    });
  }, [state, echeance, q, sent]);

  // Retour et avance du navigateur : jamais au-delà de la première question
  // incomplète.
  useEffect(() => {
    const onPop = () => {
      if (sent) return;
      window.clearTimeout(avance.current);
      const wanted = questionFromUrl();
      setQ(Math.min(wanted, firstInvalid(state, echeance)) as Question);
      setErrors({});
      moved.current = true;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [state, echeance, sent]);

  // À chaque question : la colonne remonte en haut de l'écran si la question
  // n'y est plus (mobile), puis le focus va au titre (pas au premier affichage).
  // biome-ignore lint/correctness/useExhaustiveDependencies: à chaque changement de question
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    const top = haut.current?.getBoundingClientRect().top ?? 0;
    if (top < 0 || top > window.innerHeight * 0.4)
      haut.current?.scrollIntoView({
        block: "start",
        behavior: reducedMotion() ? "auto" : "smooth",
      });
    titre.current?.focus({ preventScroll: true });
  }, [q]);

  // Résultat de l'envoi, traité une fois.
  useEffect(() => {
    if (result.status === "idle" || result.at === lastAt.current) return;
    lastAt.current = result.at;
    sending.current = false;
    setEnCours(false);
    if (result.status === "success") {
      clearEstimation();
      setSent(state);
      window.history.replaceState(null, "", window.location.pathname);
      return;
    }
    if (result.status === "invalid") {
      const fields = Object.keys(result.errors) as EstimationField[];
      const target = fields.length
        ? (Math.min(...fields.map(questionOf)) as Question)
        : 6;
      setErrors(result.errors);
      if (target !== q) {
        setQ(target);
        window.history.replaceState(null, "", urlOf(target));
        moved.current = true;
      }
    }
  }, [result, state, q]);

  function focusFirstError(found: ErreursTunnel) {
    const first = FIELDS[q].find((f) => found[f]);
    if (!first) return;
    requestAnimationFrame(() => {
      const el =
        document.getElementById(fieldId(first)) ??
        document.querySelector<HTMLInputElement>(`[name="${first}"]`);
      el?.focus();
    });
  }

  function goTo(next: Question) {
    window.clearTimeout(avance.current);
    setErrors({});
    setRepris(false);
    setQ(next);
    moved.current = true;
    window.history.pushState(null, "", urlOf(next));
  }

  /** Choix fait à la souris ou au doigt : la question suivante, après une pause. */
  function avancer(depuis: Question) {
    window.clearTimeout(avance.current);
    avance.current = window.setTimeout(() => {
      if (qActuelle.current === depuis) goTo((depuis + 1) as Question);
    }, AVANCE_MS);
  }

  function recommencer() {
    window.clearTimeout(avance.current);
    clearEstimation();
    setState(emptyEstimationState("ESTIMATION_VENTE"));
    setEcheance("");
    setErrors({});
    setRepris(false);
    meta.current = { ...meta.current, startedAt: Date.now() };
    setQ(1);
    moved.current = true;
    window.history.replaceState(null, "", window.location.pathname);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    window.clearTimeout(avance.current);
    const found = validate(q, state, echeance);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      focusFirstError(found);
      return;
    }
    if (q < TOTAL) {
      goTo((q + 1) as Question);
      return;
    }
    if (sending.current || pending) return;
    sending.current = true;
    setEnCours(true);
    const data = estimationStateToFormData(state);
    data.set(ECHEANCE_FIELD, echeance);
    const trap = event.currentTarget.elements.namedItem(HONEYPOT_FIELD);
    data.set(
      HONEYPOT_FIELD,
      trap instanceof HTMLInputElement ? trap.value : "",
    );
    data.set(STARTED_AT_FIELD, String(meta.current.startedAt));
    data.set(SENT_AT_FIELD, String(Date.now()));
    data.set(REFERER_FIELD, meta.current.referer);
    startTransition(() => dispatch(data));
  }

  /** `aria-describedby` d'un champ : son erreur éventuelle, puis ses aides. */
  const describedBy = (field: ChampTunnel, ...extra: string[]) =>
    [errors[field] ? `${fieldId(field)}-erreur` : null, ...extra]
      .filter(Boolean)
      .join(" ") || undefined;

  const busy = pending || enCours;

  return {
    /** Question affichée (1 à 6). */
    q,
    state,
    echeance,
    errors,
    /** Vrai quand la page a repris un brouillon (l'introduction se tait). */
    repris,
    /** Réponses envoyées : non nul, l'habillage montre sa confirmation. */
    sent,
    busy,
    /** L'API a échoué : l'habillage propose le téléphone. */
    failed: result.status === "error" && !busy,
    /** Au moins une réponse : « Recommencer » a un sens. */
    commence: hasAnswers(state) || echeance !== "",
    /** À poser sur le bloc de progression (remontée sur mobile). */
    haut,
    /** À poser sur le titre de la question (focus à chaque question). */
    titre,
    update,
    setEcheance,
    effacerErreur,
    avancer,
    recommencer,
    onSubmit,
    describedBy,
  };
}

export type TunnelEstimation = ReturnType<typeof useTunnelEstimation>;
