"use client";

// Le panneau de fiche : à droite, sur 60 % de la largeur (plein écran sous
// 1024 px). Il glisse une fois à l'ouverture (450 ms, rien en mouvement
// réduit) ; changer de bien ne le refait pas glisser. Le focus va au titre
// du bien, reste piégé dans le panneau (Tab, Maj+Tab) ; Échap ferme.
// Le registre reste visible et cliquable à gauche sur grand écran.
import { useEffect, useId, useRef } from "react";
import s from "./base.module.css";
import { Fiche, useGrandEcran } from "./Fiche";
import p from "./panneau.module.css";
import type { BienRegistre } from "./types";

const FOCUSABLES =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Panneau({
  bien,
  rang,
  total,
  precedent,
  suivant,
  onAller,
  onFermer,
}: {
  bien: BienRegistre;
  rang: number;
  total: number;
  precedent: BienRegistre;
  suivant: BienRegistre;
  onAller: (b: BienRegistre) => void;
  onFermer: () => void;
}) {
  const boite = useRef<HTMLDivElement>(null);
  const defile = useRef<HTMLDivElement>(null);
  const titreId = `${useId().replace(/[^\w-]/g, "")}-titre`;
  const grand = useGrandEcran();
  const reference = bien.view.reference;

  // À chaque bien : retour en haut du panneau, focus sur le titre.
  // biome-ignore lint/correctness/useExhaustiveDependencies: à chaque changement de bien
  useEffect(() => {
    defile.current?.scrollTo({ top: 0 });
    document.getElementById(titreId)?.focus({ preventScroll: true });
  }, [reference]);

  // Échap ferme ; Tab reste dans le panneau.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onFermer();
        return;
      }
      if (e.key !== "Tab" || !boite.current) return;
      const items = [
        ...boite.current.querySelectorAll<HTMLElement>(FOCUSABLES),
      ].filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );
      if (!items.length) return;
      const premier = items[0];
      const dernier = items[items.length - 1];
      const actif = document.activeElement;
      const dedans = boite.current.contains(actif);
      if (e.shiftKey && (actif === premier || !dedans)) {
        e.preventDefault();
        dernier.focus();
      } else if (!e.shiftKey && (actif === dernier || !dedans)) {
        e.preventDefault();
        premier.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onFermer]);

  // Plein écran (sous 1024 px) : la page derrière ne défile plus.
  useEffect(() => {
    if (grand) return;
    const html = document.documentElement;
    const avant = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = avant;
    };
  }, [grand]);

  return (
    <div
      ref={boite}
      className={p.panneau}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titreId}
    >
      <div ref={defile} className={p.defile}>
        <div className={p.barre}>
          <button type="button" className={p.fermer} onClick={onFermer}>
            <span aria-hidden className={p.croix} />
            Fermer
          </button>
          <span className={`${p.rang} ${s.num}`}>
            <span className={s.sr}>Bien </span>
            {rang + 1}
            <span aria-hidden> / </span>
            <span className={s.sr}> sur </span>
            {total}
          </span>
          {total > 1 ? (
            <span className={p.nav}>
              <button
                type="button"
                className={p.navBtn}
                onClick={() => onAller(precedent)}
                aria-label={`Bien précédent, réf. ${precedent.view.reference}`}
              >
                <span aria-hidden>←</span>
                <span className={p.navRef}>{precedent.view.reference}</span>
              </button>
              <button
                type="button"
                className={p.navBtn}
                onClick={() => onAller(suivant)}
                aria-label={`Bien suivant, réf. ${suivant.view.reference}`}
              >
                <span className={p.navRef}>{suivant.view.reference}</span>
                <span aria-hidden>→</span>
              </button>
            </span>
          ) : null}
        </div>
        <div key={reference} className={p.contenu}>
          <Fiche bien={bien} mode="panneau" titreId={titreId} />
        </div>
      </div>
    </div>
  );
}
