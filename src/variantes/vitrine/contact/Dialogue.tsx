"use client";

// Panneau modal natif (<dialog> ouvert par showModal) : focus piégé par le
// navigateur, Échap ferme, un clic hors du panneau ferme, le focus revient à
// l'élément qui l'a ouvert. Le contenu n'est monté que panneau ouvert (les
// identifiants des champs du socle sont uniques dans la page). Un fondu à
// l'ouverture, rien en mouvement réduit.
import { type ReactNode, useEffect, useId, useRef } from "react";
import f from "./formulaires.module.css";

export function Dialogue({
  ouvert,
  fermer,
  titre,
  surtitre,
  large = false,
  children,
}: {
  ouvert: boolean;
  fermer: () => void;
  titre: string;
  surtitre?: string;
  large?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const retour = useRef<HTMLElement | null>(null);
  const titreId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (ouvert && !d.open) {
      retour.current = document.activeElement as HTMLElement | null;
      d.showModal();
    } else if (!ouvert && d.open) {
      d.close();
    }
    // Panneau ouvert : la page derrière ne défile pas.
    document.documentElement.style.overflow = ouvert ? "hidden" : "";
  }, [ouvert]);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: clic sur le fond ; au clavier, Échap ferme (natif)
    <dialog
      ref={ref}
      className={`${f.dialogue} ${large ? f.large : ""}`}
      aria-labelledby={titreId}
      onClose={() => {
        fermer();
        retour.current?.focus({ preventScroll: true });
      }}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close();
      }}
    >
      <div className={f.panneau}>
        <div className={f.panneauTete}>
          <div>
            {surtitre ? <p className={f.surtitre}>{surtitre}</p> : null}
            <h2 id={titreId} className={f.panneauTitre}>
              {titre}
            </h2>
          </div>
          <button
            type="button"
            className={f.fermer}
            onClick={() => ref.current?.close()}
          >
            Fermer
          </button>
        </div>
        {ouvert ? children : null}
      </div>
    </dialog>
  );
}
