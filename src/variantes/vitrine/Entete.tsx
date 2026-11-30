"use client";

// En-tête de la Vitrine : l'enseigne en petit (nom en capitales, la ligne
// italique de la devanture), quatre adresses, le téléphone en clair. Sous
// 900 px, les adresses passent dans un menu ; le téléphone reste visible.
// Pose aussi `data-js` sur le site : le fondu des photos n'existe qu'avec
// JavaScript.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { agency } from "@/lib/agency";
import s from "./base.module.css";
import { liens } from "./liens";

const ADRESSES = [
  { href: liens.biens, label: "Les biens" },
  { href: liens.vendre, label: "Vendre" },
  { href: liens.cabinet, label: "Le cabinet" },
  { href: liens.contact, label: "Contact" },
] as const;

function actuelle(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Entete() {
  const pathname = usePathname() ?? "";
  const [ouvert, setOuvert] = useState(false);
  const [vu, setVu] = useState(pathname);

  // Changement de page : le menu se referme.
  if (vu !== pathname) {
    setVu(pathname);
    setOuvert(false);
  }

  useEffect(() => {
    const site = document.querySelector<HTMLElement>("[data-vitrine]");
    site?.setAttribute("data-js", "");
    // Démonstration : la barre de présentation des trois sites occupe le bas.
    if (document.querySelector('nav[aria-label="Versions du site"]'))
      site?.setAttribute("data-demo", "");
  }, []);

  useEffect(() => {
    if (!ouvert) return;
    const echap = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOuvert(false);
    };
    window.addEventListener("keydown", echap);
    return () => window.removeEventListener("keydown", echap);
  }, [ouvert]);

  return (
    <header className={s.entete}>
      <div className={`${s.w} ${s.enteteIn}`}>
        <Link href={liens.accueil} className={s.marque}>
          <span className={s.marqueNom}>{agency.name}</span>
          <span className={s.marqueSous}>{agency.tagline}</span>
        </Link>
        <nav className={s.nav} aria-label="Pages du site">
          {ADRESSES.map((a) => (
            <Link
              key={a.href}
              href={a.href}
              aria-current={actuelle(pathname, a.href) ? "page" : undefined}
            >
              {a.label}
            </Link>
          ))}
        </nav>
        <a className={s.tel} href={agency.phone.href}>
          <span className={s.sr}>Appeler le cabinet au </span>
          {agency.phone.display}
        </a>
        <button
          type="button"
          className={s.menuBouton}
          aria-expanded={ouvert}
          aria-controls="vitrine-menu"
          onClick={() => setOuvert((o) => !o)}
        >
          {ouvert ? "Fermer" : "Menu"}
        </button>
      </div>
      <nav
        id="vitrine-menu"
        className={s.menu}
        data-ouvert={ouvert || undefined}
        aria-label="Pages du site, menu"
      >
        <ul>
          <li>
            <Link
              href={liens.accueil}
              aria-current={pathname === liens.accueil ? "page" : undefined}
            >
              La vitrine
            </Link>
          </li>
          {ADRESSES.map((a) => (
            <li key={a.href}>
              <Link
                href={a.href}
                aria-current={actuelle(pathname, a.href) ? "page" : undefined}
              >
                {a.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
