"use client";

// Comportement du formulaire de contact, sans aucun style. Chaque habillage
// dessine ses champs et branche ce crochet :
// - validation à la sortie d'un champ déjà rempli, puis à l'envoi ; jamais
//   pendant la frappe (une erreur affichée s'efface dès que la saisie est juste) ;
// - la Server Action revalide tout ; ses erreurs reviennent sous le bon champ ;
// - un seul envoi à la fois ; échec de l'API : saisie conservée (`failed`) ;
// - sans JavaScript : envoi par `action` (`formAction`) ;
// - bien cité depuis une fiche (`?ref=`) : `citeBien` tant que l'objet et la
//   référence le désignent encore.
import { usePathname } from "next/navigation";
import {
  type FormEvent,
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
import { envoyerContact, type ResultatContact } from "@/socle/actions/contact";
import {
  type Champ,
  type Erreurs,
  type Objet,
  type Saisie,
  saisieVide,
  valider,
} from "@/socle/contact/sujets";

/** Bien cité depuis une fiche (`?ref=`), réduit à ce que le cartel affiche. */
export type BienCite = {
  reference: string;
  referenceLabel: string;
  title: string;
  place: string;
  priceLabel: string;
  href: string;
  image: { src: string; alt: string } | null;
};

const INITIAL: ResultatContact = {
  status: "idle",
  errors: {},
  values: null,
  attempt: 0,
};

/** Ordre des champs, donc du résumé d'erreurs. */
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

/** Identifiants DOM des champs : partagés par l'habillage et le résumé. */
export const ID: Record<Champ, string> = {
  objet: "contact-objet",
  propertyReference: "contact-reference",
  firstName: "contact-prenom",
  lastName: "contact-nom",
  email: "contact-email",
  phone: "contact-telephone",
  message: "contact-message",
  rgpd: "contact-accord",
};

/** Champs accompagnés d'une aide (référence, téléphone, compteur). */
const AVEC_AIDE: ReadonlySet<Champ> = new Set([
  "propertyReference",
  "phone",
  "message",
]);

/** `aria-describedby` d'un champ : son aide éventuelle, puis son erreur. */
export function describedBy(field: Champ, errors: Erreurs): string | undefined {
  const ids = [
    AVEC_AIDE.has(field) ? `${ID[field]}-aide` : null,
    errors[field] ? `${ID[field]}-erreur` : null,
  ].filter(Boolean);
  return ids.length > 0 ? ids.join(" ") : undefined;
}

export function useFormulaireContact({
  objet,
  reference,
  message,
  bien,
}: {
  objet?: Objet;
  reference?: string;
  message?: string;
  bien: BienCite | null;
}) {
  const pathname = usePathname();
  const [result, formAction, pending] = useActionState(envoyerContact, INITIAL);
  const [values, setValues] = useState<Saisie>(
    () =>
      result.values ?? {
        ...saisieVide(objet ?? "", reference ?? ""),
        message: message ?? "",
      },
  );
  const [errors, setErrors] = useState<Erreurs>(result.errors);
  const [summary, setSummary] = useState(result.status === "invalid");
  const [summaryAttempt, setSummaryAttempt] = useState(0);
  const [referer, setReferer] = useState("");
  const submitting = useRef(false);
  // Appui sur « Envoyer » : la sortie du champ en cours ne valide pas (le
  // message inséré décalerait le bouton sous le pointeur).
  const pressedAt = useRef(0);

  // Nouvelle réponse de la Server Action : ses erreurs remplacent les nôtres.
  const [seen, setSeen] = useState(result.attempt);
  if (result.attempt !== seen) {
    setSeen(result.attempt);
    setErrors(result.errors);
    if (result.status === "invalid") {
      setSummary(true);
      setSummaryAttempt((n) => n + 1);
    }
  }

  useEffect(() => {
    if (result.attempt > 0) submitting.current = false;
  }, [result]);

  useEffect(() => {
    setReferer(document.referrer);
  }, []);

  function update<K extends Champ>(field: K, value: Saisie[K]) {
    const next = { ...values, [field]: value };
    setValues(next);
    // Choix d'un objet ou case cochée : la réponse est complète, on valide.
    if (errors[field] || field === "objet" || field === "rgpd") {
      const message = valider(next)[field];
      setErrors((current) => ({ ...current, [field]: message }));
    }
  }

  function onBlur(field: Champ) {
    if (Date.now() - pressedAt.current < 1000) return;
    const raw = values[field];
    const filled = typeof raw === "string" ? raw.trim() !== "" : Boolean(raw);
    if (!filled && !errors[field]) return;
    const message = valider(values)[field];
    setErrors((current) => ({ ...current, [field]: message }));
  }

  // Avec JavaScript, l'envoi passe par l'appel direct de l'action : React ne
  // remet pas le formulaire à zéro (la case cochée resterait décochée).
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || pending) return;
    const next = valider(values);
    if (Object.values(next).some(Boolean)) {
      setErrors(next);
      setSummary(true);
      setSummaryAttempt((n) => n + 1);
      return;
    }
    submitting.current = true;
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  /** À appeler à l'appui sur « Envoyer » (pointeur), avant la sortie du champ. */
  function appuiEnvoi() {
    pressedAt.current = Date.now();
  }

  /** Erreurs dans l'ordre des champs, pour le résumé. */
  const liste = ORDRE.flatMap((field) => {
    const message = errors[field];
    return message ? [{ id: ID[field], message }] : [];
  });

  const citeBien =
    bien &&
    values.objet === "bien" &&
    values.propertyReference === bien.reference
      ? bien
      : null;

  /** Attributs communs d'un champ : identifiant, état, aides, validation. */
  const champ = (field: Champ) => ({
    id: ID[field],
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": describedBy(field, errors),
    onBlur: () => onBlur(field),
  });

  return {
    /** Envoi réussi : l'habillage montre sa confirmation. */
    envoye: result.status === "success",
    /** L'API a échoué : saisie conservée, l'habillage donne le téléphone. */
    failed: result.status === "failed",
    formAction,
    pending,
    values,
    errors,
    /** Résumé d'erreurs à afficher (après un envoi refusé). */
    summary: summary && liste.length > 0,
    summaryAttempt,
    liste,
    citeBien,
    /** Champs cachés de provenance. */
    page: pathname ?? "",
    referer,
    update,
    onSubmit,
    appuiEnvoi,
    champ,
  };
}
