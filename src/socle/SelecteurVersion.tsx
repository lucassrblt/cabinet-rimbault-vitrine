"use client";

// Barre de présentation : passe d'un site à l'autre à la même page (accueil,
// biens, fiche…) pendant le rendez-vous avec le client. Affichée seulement si
// `NEXT_PUBLIC_SELECTEUR_VERSIONS=on` (layout racine) : jamais en production.
import Link from "next/link";
import { usePathname } from "next/navigation";
import s from "./selecteur.module.css";
import { VERSIONS, versionDe } from "./versions";

export function SelecteurVersion() {
  const pathname = usePathname() ?? "/";
  const actuelle = versionDe(pathname);
  // Même page dans l'autre site : on retire la racine actuelle, on pose l'autre.
  const reste = pathname.slice(actuelle.racine.length) || "/";
  return (
    <nav className={s.barre} aria-label="Versions du site">
      {VERSIONS.map((v) => (
        <Link
          key={v.slug}
          href={v.racine + (reste === "/" && v.racine ? "" : reste)}
          className={s.lien}
          aria-current={v.slug === actuelle.slug ? "page" : undefined}
          title={v.parti}
        >
          {v.nom}
        </Link>
      ))}
    </nav>
  );
}
