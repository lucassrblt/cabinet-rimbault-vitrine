"use client";

// La barre de contact de la Vitrine, fixée en bas de l'écran : le bien
// affiché, « Appeler » et « Demander une visite », la seule action grenat.
// Elle ne double jamais un cartel : le titre et le prix n'y paraissent que
// sur la fiche, quand aucun cartel du bien (`[data-cartel]`) n'est à
// l'écran ; sur l'accueil, le cartel est toujours là, la barre ne porte que
// « 03 / 05 · Réf. 10.130 ». Sur mobile, une seule ligne : les deux actions. Elle passe le relais : tant qu'un bloc qui porte déjà
// ces actions est à l'écran (`[data-relais]` : le cartel de la fiche, l'écran
// « prochain bien », le cabinet), elle s'efface ; on ne voit jamais deux fois
// les mêmes boutons.
//
// Accueil : le bien affiché est celui qui coupe le milieu de l'écran
// (IntersectionObserver), annoncé discrètement (aria-live) ; « Précédent » et
// « Suivant », les flèches ↑ ↓ du clavier font défiler la page d'un écran à
// l'autre, mais seulement quand l'écran courant tient dans la fenêtre :
// sinon la flèche garde son défilement natif jusqu'au bas de l'écran. Les images ne bougent jamais : c'est la page qui défile.
// Les écrans pas encore vus reçoivent leur cartel en fondu, une fois.
import { useCallback, useEffect, useRef, useState } from "react";
import { agency } from "@/lib/agency";
import s from "./base.module.css";
import { BoutonVisite } from "./contact/Contacts";
import { type BienVitrine, deuxChiffres } from "./liens";
import v from "./vitrine.module.css";

function mouvementReduit(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function saisie(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(target.tagName)
  );
}

/** L'écran qui coupe le milieu de la fenêtre, -1 avant le premier. */
function ecranCourant(ecrans: readonly HTMLElement[]): number {
  const milieu = window.innerHeight / 2;
  return ecrans.findIndex((e) => {
    const r = e.getBoundingClientRect();
    return r.top <= milieu && r.bottom > milieu;
  });
}

export function Barre({
  biens,
  mode,
  dpe,
}: {
  biens: readonly BienVitrine[];
  mode: "accueil" | "fiche";
  /** Fiche : classe DPE, raccourci vers les mentions énergie. */
  dpe?: string | null;
}) {
  const [rang, setRang] = useState(0);
  const [relais, setRelais] = useState(mode === "fiche");
  const [cartelVu, setCartelVu] = useState(true);
  const [annonce, setAnnonce] = useState("");
  const premier = useRef(true);
  const bien = biens[rang] ?? biens[0];

  // Relais : la barre s'efface tant qu'un bloc d'actions est à l'écran.
  useEffect(() => {
    const blocs = [...document.querySelectorAll<HTMLElement>("[data-relais]")];
    if (!blocs.length) {
      setRelais(false);
      return;
    }
    const vus = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) vus.add(e.target);
          else vus.delete(e.target);
        }
        setRelais(vus.size > 0);
      },
      { threshold: 0.15 },
    );
    for (const b of blocs) io.observe(b);
    return () => io.disconnect();
  }, []);

  // Fiche : un cartel du bien est-il à l'écran ? (titre et prix sinon)
  useEffect(() => {
    if (mode !== "fiche") return;
    const blocs = [...document.querySelectorAll<HTMLElement>("[data-cartel]")];
    if (!blocs.length) {
      setCartelVu(false);
      return;
    }
    const vus = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) vus.add(e.target);
        else vus.delete(e.target);
      }
      setCartelVu(vus.size > 0);
    });
    for (const b of blocs) io.observe(b);
    return () => io.disconnect();
  }, [mode]);

  // Accueil : quel bien coupe le milieu de l'écran ; fondu des cartels.
  useEffect(() => {
    if (mode !== "accueil") return;
    const racine = document.querySelector<HTMLElement>("[data-vitrine-ecrans]");
    racine?.setAttribute("data-anim", "");
    // Aimantation douce d'un écran à l'autre (jamais `mandatory` : un écran
    // peut dépasser la fenêtre en paysage ou en texte agrandi).
    const html = document.documentElement;
    html.style.scrollSnapType = "y proximity";
    const ecrans = [...document.querySelectorAll<HTMLElement>("[data-ecran]")];
    const milieu = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const n = (e.target as HTMLElement).dataset.bien;
          if (n !== undefined) setRang(Number(n));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    const vue = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute("data-vu", "");
            vue.unobserve(e.target);
          }
        }
      },
      { threshold: 0 },
    );
    for (const e of ecrans) {
      milieu.observe(e);
      vue.observe(e);
    }
    return () => {
      milieu.disconnect();
      vue.disconnect();
      html.style.scrollSnapType = "";
    };
  }, [mode]);

  // Annonce du bien affiché, sauf au premier rendu.
  useEffect(() => {
    if (mode !== "accueil" || !bien) return;
    if (premier.current) {
      premier.current = false;
      return;
    }
    setAnnonce(
      `Bien ${rang + 1} sur ${biens.length} : ${bien.titre}${bien.prix ? `, ${bien.prix}` : ""}.`,
    );
  }, [mode, rang, bien, biens.length]);

  /** Écran voisin : d'un bien à l'autre, puis la suite (prochain bien, cabinet). */
  const aller = useCallback((sens: 1 | -1) => {
    const ecrans = [...document.querySelectorAll<HTMLElement>("[data-ecran]")];
    if (!ecrans.length) return;
    let actuel = ecranCourant(ecrans);
    if (actuel < 0)
      actuel = ecrans[0].getBoundingClientRect().top > 0 ? -1 : ecrans.length;
    const cible = actuel + sens;
    const behavior: ScrollBehavior = mouvementReduit() ? "auto" : "smooth";
    if (cible < 0) {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    ecrans[Math.min(cible, ecrans.length - 1)]?.scrollIntoView({
      block: "start",
      behavior,
    });
  }, []);

  useEffect(() => {
    if (mode !== "accueil") return;
    const touche = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (saisie(e.target) || document.querySelector("dialog[open]")) return;
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      // L'écran courant dépasse la fenêtre (paysage, texte agrandi) : la
      // flèche fait défiler normalement.
      const ecrans = [
        ...document.querySelectorAll<HTMLElement>("[data-ecran]"),
      ];
      const ecran = ecrans[ecranCourant(ecrans)];
      if (ecran) {
        const r = ecran.getBoundingClientRect();
        const bas = window.innerHeight;
        if (e.key === "ArrowDown" && r.bottom > bas + 2) return;
        if (e.key === "ArrowUp" && r.top < -2) return;
      }
      e.preventDefault();
      aller(e.key === "ArrowDown" ? 1 : -1);
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [mode, aller]);

  if (!bien) return null;
  const visible = !relais;

  return (
    <>
      <div
        className={v.barre}
        data-barre
        data-visible={visible || undefined}
        data-mode={mode}
        inert={!visible}
      >
        <div className={`${s.w} ${v.barreIn}`}>
          {mode === "accueil" && biens.length > 1 ? (
            <div className={v.barreNav}>
              <button
                type="button"
                className={v.fleche}
                onClick={() => aller(-1)}
                disabled={rang === 0}
                aria-label="Bien précédent"
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
                </svg>
              </button>
              <button
                type="button"
                className={v.fleche}
                onClick={() => aller(1)}
                aria-label={
                  rang === biens.length - 1 ? "Écran suivant" : "Bien suivant"
                }
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" />
                </svg>
              </button>
              <span className={`${v.compteur} ${s.num}`} aria-hidden="true">
                <b>{deuxChiffres(rang + 1)}</b> / {deuxChiffres(biens.length)}
              </span>
            </div>
          ) : null}
          <p className={`${v.barreBien} ${s.num}`}>
            <span className={s.rep}>{bien.refLabel}</span>
            {mode === "fiche" && !cartelVu ? (
              <>
                <span className={v.barreTitre}>{bien.titre}</span>
                {bien.prix ? (
                  <span className={v.barrePrix}>{bien.prix}</span>
                ) : null}
              </>
            ) : null}
            {mode === "fiche" ? (
              <a className={`${s.u} ${v.barreDpe}`} href="#energie">
                {dpe ? `DPE ${dpe}` : "DPE"}
                <span className={s.sr}>
                  , performance énergétique et mentions
                </span>
              </a>
            ) : null}
          </p>
          <div className={v.barreActions}>
            <a
              className={`${s.btn} ${s.contour} ${v.appeler}`}
              href={agency.phone.href}
            >
              <span className={v.appelerCourt}>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M5.2 2.5 3.4 2.6c-.6 0-1 .5-1 1.1.2 5.2 4.6 9.6 9.8 9.9.6 0 1.1-.4 1.2-1l.1-1.8-2.7-1.2-1.3 1.3c-1.6-.7-2.9-2-3.6-3.6l1.3-1.3z" />
                </svg>
                Appeler
              </span>
              <span className={`${v.appelerLong} ${s.num}`}>
                <span className={s.sr}>Appeler le </span>
                {agency.phone.display}
              </span>
            </a>
            <BoutonVisite bien={bien} className={`${s.btn} ${v.demander}`} />
          </div>
        </div>
      </div>
      <p className={s.sr} aria-live="polite">
        {annonce}
      </p>
    </>
  );
}
