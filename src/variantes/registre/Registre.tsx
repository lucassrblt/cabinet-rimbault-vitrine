"use client";

// Le registre : tous les biens d'un coup d'œil, et rien d'autre.
// - Grand écran : une ligne par bien, colonnes alignées (réf., bien, pièces,
//   surface, ville, prix, repère). L'aperçu photo occupe un emplacement fixe
//   à droite : il montre le bien survolé ou focalisé au clavier (fondu de
//   250 ms) et, au repos, le premier bien dont la photo a réellement chargé.
//   Il ne suit pas la souris, ne zoome pas.
// - Sous 1024 px : toujours des lignes, une vignette 88 × 66 à gauche et
//   trois lignes de texte (réf. et repère, bien et surface, ville et prix) ;
//   cinq biens tiennent dans un écran de téléphone.
// - La colonne « Repère » réunit ce qui distingue un bien : Exclusivité,
//   Sous offre, et Vente ou Location quand le registre mêle les deux.
// Un clic ouvre la fiche dans un panneau, sans quitter la liste : l'adresse
// devient /v/registre/biens/<réf> (pushState), Retour et Échap le ferment,
// un rechargement ouvre la vraie page. Ouvrir un autre bien remplace
// l'adresse (Retour ramène toujours à la liste). À l'ouverture comme à la
// fermeture, la ligne cliquée reste exactement sous la souris : la page
// défile d'autant que la liste s'est déplacée en se resserrant.
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  type MouseEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { agency } from "@/lib/agency";
import s from "./base.module.css";
import { ContenuLigne, EnTetes, reperesDe } from "./LigneBien";
import l from "./liste.module.css";
import { Panneau } from "./Panneau";
import { suivre, useEtatPhotos } from "./photo";
import type { BienRegistre } from "./types";

function memePage(a: string, b: string): boolean {
  try {
    return decodeURIComponent(a) === decodeURIComponent(b);
  } catch {
    return a === b;
  }
}

export function Registre({ biens }: { biens: BienRegistre[] }) {
  const pathname = usePathname() ?? "";
  const etat = useEtatPhotos();
  const [survol, setSurvol] = useState<number | null>(null);
  const lignes = useRef(new Map<string, HTMLAnchorElement>());
  const derniere = useRef<string | null>(null);
  const pousse = useRef(false);
  const base = useRef(pathname);
  const ancre = useRef<{ ref: string; top: number } | null>(null);

  const ouvert = biens.find((b) => memePage(b.href, pathname)) ?? null;
  const index = ouvert ? biens.indexOf(ouvert) : -1;

  const { marques, avecRepere } = reperesDe(biens);

  /** Retient la position à l'écran d'une ligne, avant que la liste bouge. */
  const noterAncre = useCallback((ref: string | null) => {
    const el = ref ? lignes.current.get(ref) : null;
    ancre.current =
      ref && el ? { ref, top: el.getBoundingClientRect().top } : null;
  }, []);

  const ouvrir = (bien: BienRegistre, e?: MouseEvent) => {
    if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return;
    if (e && e.button !== 0) return;
    e?.preventDefault();
    derniere.current = bien.view.reference;
    if (ouvert) {
      window.history.replaceState(null, "", bien.href);
    } else {
      noterAncre(bien.view.reference);
      pousse.current = true;
      window.history.pushState(null, "", bien.href);
    }
  };

  const fermer = useCallback(() => {
    noterAncre(derniere.current);
    if (pousse.current) {
      pousse.current = false;
      window.history.back();
    } else {
      window.history.replaceState(null, "", base.current);
    }
  }, [noterAncre]);

  // Retour du navigateur, panneau ouvert : même ancrage que « Fermer ».
  useEffect(() => {
    if (!ouvert) return;
    const ref = ouvert.view.reference;
    const onPop = () => {
      if (!ancre.current) noterAncre(ref);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [ouvert, noterAncre]);

  // La liste vient de se resserrer (ou de s'élargir) : la ligne reprend sa
  // place à l'écran, avant que rien ne soit peint.
  const estOuvert = ouvert !== null;
  // biome-ignore lint/correctness/useExhaustiveDependencies: à l'ouverture et à la fermeture seulement
  useLayoutEffect(() => {
    const a = ancre.current;
    ancre.current = null;
    if (!a) return;
    const el = lignes.current.get(a.ref);
    if (!el) return;
    const delta = el.getBoundingClientRect().top - a.top;
    if (Math.abs(delta) > 0.5)
      window.scrollTo({ top: window.scrollY + delta, behavior: "instant" });
  }, [estOuvert]);

  // Fermeture (Retour, Échap, bouton) : le focus revient à la ligne.
  const etaitOuvert = useRef(false);
  useEffect(() => {
    if (!ouvert) base.current = pathname;
  }, [ouvert, pathname]);
  useEffect(() => {
    if (ouvert) {
      etaitOuvert.current = true;
      derniere.current = ouvert.view.reference;
      return;
    }
    if (!etaitOuvert.current) return;
    etaitOuvert.current = false;
    pousse.current = false;
    const ref = derniere.current;
    if (ref) lignes.current.get(ref)?.focus({ preventScroll: true });
  }, [ouvert]);

  const enregistrer = (ref: string) => (el: HTMLAnchorElement | null) => {
    if (el) lignes.current.set(ref, el);
    else lignes.current.delete(ref);
  };

  // L'aperçu : le bien survolé, sinon le premier dont la photo a chargé
  // (à défaut, le premier dont la photo n'a pas échoué).
  const photoOk = (b: BienRegistre) =>
    !!b.apercu && etat(b.apercu.url) === "ok";
  const photoPossible = (b: BienRegistre) =>
    !!b.apercu && etat(b.apercu.url) !== "ko";
  const repos = biens.find(photoOk) ?? biens.find(photoPossible) ?? biens[0];
  const apercu = (survol !== null ? biens[survol] : null) ?? repos;
  const apercuAvecPhoto = apercu ? photoPossible(apercu) : false;

  return (
    <div
      className={l.registre}
      data-ouvert={ouvert ? "" : undefined}
      data-repere={avecRepere ? "" : undefined}
    >
      <p className={`${l.compte} ${s.cap}`}>
        {biens.length} {biens.length > 1 ? "biens" : "bien"} au registre
      </p>

      <div className={l.corps}>
        <div className={l.tableau}>
          <EnTetes avecRepere={avecRepere} />
          <ol className={l.lignes}>
            {biens.map((b, k) => (
              <li key={b.view.reference}>
                <Link
                  href={b.href}
                  ref={enregistrer(b.view.reference)}
                  className={`${l.ligne} ${s.num}`}
                  data-actif={ouvert === b ? "" : undefined}
                  aria-current={ouvert === b ? "true" : undefined}
                  onClick={(e) => ouvrir(b, e)}
                  onMouseEnter={() => setSurvol(k)}
                  onFocus={() => setSurvol(k)}
                >
                  <ContenuLigne
                    bien={b}
                    marques={marques[k]}
                    avecRepere={avecRepere}
                    etat={etat}
                  />
                </Link>
              </li>
            ))}
          </ol>
        </div>

        <aside className={l.apercu} aria-hidden>
          {/* Place réservée (4/3) quel que soit le bien : la page ne bouge
              jamais au survol. Sans photo, une mention dans un cadre filet. */}
          <div
            className={l.apercuPhoto}
            data-vide={apercuAvecPhoto ? undefined : ""}
          >
            {biens.map((b) =>
              b.apercu && etat(b.apercu.url) !== "ko" ? (
                <Image
                  key={b.view.reference}
                  src={b.apercu.url}
                  alt=""
                  fill
                  sizes="(min-width: 1440px) 460px, 32vw"
                  loading="eager"
                  className={l.apercuImg}
                  data-vu={b === apercu ? "" : undefined}
                  {...suivre(b.apercu.url)}
                />
              ) : null,
            )}
            {apercu && !apercuAvecPhoto ? (
              <p className={`${l.apercuVide} ${s.num}`}>
                <span>Pas de photo en ligne pour ce bien.</span>
                <span>Photos sur demande au {agency.phone.display}</span>
              </p>
            ) : null}
          </div>
          {/* Tous les cartels dans la même case : la hauteur est celle du
              plus long, seul celui du bien montré est visible. */}
          <div className={l.apercuCartels}>
            {biens.map((b) => {
              const nb = b.photos.filter((p) => etat(p.url) !== "ko").length;
              return (
                <p
                  key={b.view.reference}
                  className={`${l.apercuCartel} ${s.num}`}
                  data-vu={b === apercu ? "" : undefined}
                >
                  <span>Réf. {b.view.reference}</span>
                  <span>{b.view.title}</span>
                  {b.view.place ? <span>{b.view.place}</span> : null}
                  <span className={l.apercuNb}>
                    {photoPossible(b) && nb > 1
                      ? `${nb} photos dans la fiche`
                      : "\u00a0"}
                  </span>
                </p>
              );
            })}
          </div>
        </aside>
      </div>

      {ouvert ? (
        <Panneau
          bien={ouvert}
          rang={index}
          total={biens.length}
          precedent={biens[(index - 1 + biens.length) % biens.length]}
          suivant={biens[(index + 1) % biens.length]}
          onAller={(b) => ouvrir(b)}
          onFermer={fermer}
        />
      ) : null}
    </div>
  );
}
