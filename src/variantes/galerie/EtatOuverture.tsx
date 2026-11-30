"use client";

// État d'ouverture du cabinet, calculé à l'heure de Paris depuis les horaires
// confirmés (`openingStatus`, même source que `agency.hours`). Calculé dans le
// navigateur après l'hydratation : une page mise en cache ne montre jamais un
// état périmé, et le serveur ne rend qu'un emplacement vide de même hauteur.
// Rafraîchi chaque minute. Rien n'est affiché si les horaires ne sont pas
// confirmés par l'agent.
import { useEffect, useState } from "react";
import { agency } from "@/lib/agency";
import { openingStatus } from "@/lib/opening";
import s from "./base.module.css";

export function EtatOuverture({
  forme = "long",
  className,
}: {
  /** « long » : phrase complète ; « court » : quand la place manque. */
  forme?: "long" | "court";
  className?: string;
}) {
  const [texte, setTexte] = useState<string | null>(null);

  useEffect(() => {
    if (!agency.hoursConfirmed) return;
    const lire = () => {
      const etat = openingStatus();
      setTexte(forme === "court" ? etat.short : etat.label);
    };
    lire();
    const t = window.setInterval(lire, 60_000);
    return () => window.clearInterval(t);
  }, [forme]);

  if (!agency.hoursConfirmed) return null;
  return <span className={`${s.etat} ${className ?? ""}`}>{texte ?? " "}</span>;
}
