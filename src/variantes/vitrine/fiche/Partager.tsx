"use client";

// « Envoyer ce bien à un proche » : le partage du téléphone s'il existe,
// sinon le lien copié, annoncé discrètement.
import { useState } from "react";
import b from "../base.module.css";
import f from "./fiche.module.css";

export function Partager({ titre }: { titre: string }) {
  const [etat, setEtat] = useState("");

  const partager = async () => {
    const url = window.location.href.split("#")[0];
    if (navigator.share) {
      try {
        await navigator.share({ title: titre, url });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setEtat("Lien copié.");
    } catch {
      setEtat(`Copiez ce lien : ${url}`);
    }
  };

  return (
    <span className={f.partager}>
      <button type="button" className={b.u} onClick={partager}>
        Envoyer ce bien à un proche
      </button>
      <output className={f.etat} aria-live="polite">
        {etat}
      </output>
    </span>
  );
}
