"use client";

// Barre basse de la fiche : le prix, « Demander une visite » et le numéro,
// posée sur le mur (jamais sur une photo), séparée par un filet.
// - Sous 900 px : toujours là (le cartel n'a pas de boutons sur mobile).
// - Au-delà : elle n'apparaît (fondu, 300 ms) qu'une fois la demande de
//   visite du cartel sortie de l'écran par le haut, pour que le contact
//   reste à portée pendant qu'on lit la description, les pièces et le DPE.
// `data-barre-fixe` : le pied de page se réserve sa hauteur (base.module.css).
import Link from "next/link";
import { useEffect, useState } from "react";
import { agency } from "@/lib/agency";
import s from "./base.module.css";
import f from "./fiche.module.css";

export function BarreVisite({
  href,
  prix,
  reference,
  titre,
  cible,
}: {
  href: string;
  prix: string;
  reference: string;
  titre: string;
  /** Identifiant de la demande de visite du cartel, observée sur desktop. */
  cible: string;
}) {
  const [passe, setPasse] = useState(false);

  useEffect(() => {
    const el = document.getElementById(cible);
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      setPasse(!e.isIntersecting && e.boundingClientRect.top < 0);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [cible]);

  return (
    <div
      className={`${f.barre} ${s.num}`}
      data-barre-fixe
      data-passe={passe || undefined}
    >
      <div className={`${s.w} ${f.barreIn}`}>
        <p className={f.barreBien}>
          <span className={f.barreRef}>{reference}</span>
          <span className={f.barreTitre}>{titre}</span>
          {prix ? <span className={f.barrePrix}>{prix}</span> : null}
        </p>
        <Link className={`${s.btn} ${f.barreBtn}`} href={href}>
          <span className={f.long}>Demander une visite</span>
          <span className={f.court}>Visite</span>
        </Link>
        <a
          className={f.barreTel}
          href={agency.phone.href}
          aria-label={`Appeler le cabinet, ${agency.phone.display}`}
        >
          <svg
            aria-hidden="true"
            focusable="false"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5.5 3.5h3l1.6 4.2-2.1 1.4a11 11 0 0 0 6.9 6.9l1.4-2.1 4.2 1.6v3a2 2 0 0 1-2.2 2A17.5 17.5 0 0 1 3.5 5.7a2 2 0 0 1 2-2.2Z" />
          </svg>
          <span className={f.barreNum}>{agency.phone.display}</span>
        </a>
      </div>
    </div>
  );
}
