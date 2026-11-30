"use client";

// État d'ouverture du cabinet à l'heure de Paris (`openingStatus`, mêmes
// horaires qu'`agency.hours`). Calculé dans le navigateur : une page en cache
// ne montre jamais un état périmé. Rien sans horaires confirmés.
import { useEffect, useState } from "react";
import { agency } from "@/lib/agency";
import { openingStatus } from "@/lib/opening";

export function Ouverture({
  forme = "long",
  className,
}: {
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
  return <span className={className}>{texte ?? " "}</span>;
}
