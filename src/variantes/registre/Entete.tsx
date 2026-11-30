"use client";

// En-tête bas du Registre : la marque, quatre liens, le numéro en clair.
// Sur mobile, la navigation passe sur une deuxième ligne : rien à déplier,
// le numéro reste visible et cliquable.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { agency } from "@/lib/agency";
import { liensDe } from "@/socle/versions";
import s from "./base.module.css";
import { RACINE } from "./types";

const liens = liensDe(RACINE);

const MENU = [
  { href: liens.biens, label: "Les biens", court: "Biens" },
  { href: liens.vendre, label: "Vendre", court: "Vendre" },
  { href: liens.cabinet, label: "Le cabinet", court: "Le cabinet" },
  { href: liens.contact, label: "Contact", court: "Contact" },
];

export function Entete() {
  const pathname = usePathname() ?? "";
  return (
    <header className={s.entete}>
      <div className={`${s.w} ${s.enteteIn}`}>
        <Link className={s.marque} href={liens.accueil}>
          <b>{agency.name}</b>
          <span>{agency.tagline}</span>
        </Link>
        <nav aria-label="Navigation principale" style={{ display: "contents" }}>
          <ul className={s.menu}>
            {MENU.map((m) => (
              <li key={m.href}>
                <Link
                  href={m.href}
                  aria-current={
                    pathname === m.href || pathname.startsWith(`${m.href}/`)
                      ? "page"
                      : undefined
                  }
                >
                  {m.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <a
          className={`${s.tel} ${s.num}`}
          href={agency.phone.href}
          aria-label={`Appeler le cabinet au ${agency.phone.display}`}
        >
          {agency.phone.display}
        </a>
      </div>
    </header>
  );
}
