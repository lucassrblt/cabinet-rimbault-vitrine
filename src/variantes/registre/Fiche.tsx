"use client";

// La fiche d'un bien, dans le panneau (à côté du registre) ou sur sa page
// (/v/registre/biens/<réf>). Toujours le même ordre :
//   1. identité, prix et honoraires ;
//   2. « Demander une visite » (la seule action grenat), le numéro en clair,
//      WhatsApp quand le numéro sera connu, « Copier le lien » ;
//   3. les photos, avec compteur, fondu enchaîné au clic seulement ;
//   La tête porte aussi, toujours visibles, les classes DPE et GES et le
//   coût estimé de l'énergie (une ligne compacte, couleurs officielles) ;
//   4. Le bien · Énergie · Honoraires et copropriété : en onglets dans le
//      panneau sur grand écran (les échelles complètes), en sections partout
//      ailleurs ;
//   5. sur la page seulement, l'alerte « Prévenez-moi des prochains biens »
//      (dans le panneau, celle du registre reste visible à gauche).
// Sous 1024 px, une barre « Appeler · Visite » apparaît en bas de l'écran
// dès que les boutons de la tête sont sortis de l'écran (jamais en double).
import Link from "next/link";
import {
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { agency } from "@/lib/agency";
import type { Fact } from "@/lib/property/view";
import { liensDe } from "@/socle/versions";
import s from "./base.module.css";
import { Energie, EnergieCompacte } from "./Energie";
import f from "./fiche.module.css";
import { FormulaireAlerte } from "./formulaires/Alerte";
import { FormulaireVisite } from "./formulaires/Visite";
import { Photos } from "./Photos";
import { useEtatPhotos } from "./photo";
import { type BienRegistre, RACINE } from "./types";

const liens = liensDe(RACINE);

/** Vrai au-delà de 1024 px (onglets du panneau). Faux au rendu serveur. */
export function useGrandEcran(): boolean {
  const [grand, setGrand] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const lire = () => setGrand(mq.matches);
    lire();
    mq.addEventListener("change", lire);
    return () => mq.removeEventListener("change", lire);
  }, []);
  return grand;
}

function whatsappHref(reference: string, url: string): string | null {
  if (!agency.whatsapp) return null;
  const numero = agency.whatsapp.replace(/\D/g, "").replace(/^0/, "33");
  const texte = `Bonjour, je vous écris au sujet du bien réf. ${reference} : ${url}`;
  return `https://wa.me/${numero}?text=${encodeURIComponent(texte)}`;
}

/** Lignes courtes sous le titre : pièces et chambres, extérieur, étage. */
function mesures(bien: BienRegistre): string[] {
  const fact = (prefix: string) =>
    bien.view.facts.find((x) => x.label.startsWith(prefix));
  const out: string[] = [];
  const chambres = fact("Chambre");
  if (chambres) out.push(`${chambres.value} ${chambres.label.toLowerCase()}`);
  const ext = fact("Extérieur");
  if (ext) out.push(ext.value.toLowerCase());
  const etage = fact("Étage");
  if (etage) out.push(etageEnClair(etage.value));
  return out;
}

/** « 6ᵉ sur 6 » → « dernier étage » ; « 3ᵉ sur 6 » → « 3ᵉ étage sur 6 ». */
function etageEnClair(valeur: string): string {
  if (/^rez-de-chauss/i.test(valeur)) return "rez-de-chaussée";
  const m = valeur.match(/^(\d+)(\S*)\s+sur\s+(\d+)$/);
  if (m) {
    return m[1] === m[3] ? "dernier étage" : `${m[1]}${m[2]} étage sur ${m[3]}`;
  }
  return /étage/i.test(valeur) ? valeur : `${valeur} étage`;
}

/** Le sous-titre, sans répéter le « 2 pièces » déjà dans le titre. */
function sousTitre(bien: BienRegistre, lignes: string[]): string | null {
  const brut = bien.view.subtitle;
  if (!brut) return lignes.length ? lignes.join(", ") : null;
  const titre = bien.view.title.toLowerCase();
  const garde = brut
    .split(/,\s*/)
    .filter(
      (x) => !(/^\d+\s+pièces?$/i.test(x) && titre.includes(x.toLowerCase())),
    );
  if (!garde.length) return null;
  const texte = garde.join(", ");
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

/** « l’appartement 2 pièces », « la maison 5 pièces », « le studio ». */
function nommer(head: string): string {
  const bas = head.charAt(0).toLowerCase() + head.slice(1);
  const mot = bas.split(" ")[0];
  if (/^[aeiouéèêh]/.test(mot)) return `l’${bas}`;
  if (mot === "maison" || mot === "villa") return `la ${bas}`;
  if (mot === "bureaux") return `les ${bas}`;
  return `le ${bas}`;
}

/** Visible quand l'élément suivi est sorti de l'écran (barre du bas). */
function useHorsEcran(cible: RefObject<HTMLElement | null>): boolean {
  const [hors, setHors] = useState(false);
  useEffect(() => {
    const el = cible.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setHors(!e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [cible]);
  return hors;
}

export function Fiche({
  bien,
  mode,
  titreId,
  entete,
}: {
  bien: BienRegistre;
  mode: "panneau" | "page";
  /** Identifiant du titre (le panneau s'en sert comme nom accessible). */
  titreId?: string;
  /** Bandeau du panneau (fermer, précédent, suivant), posé au-dessus. */
  entete?: ReactNode;
}) {
  const { view } = bien;
  const uid = useId().replace(/[^\w-]/g, "");
  const ids = {
    titre: titreId ?? `${uid}-titre`,
    photos: `${uid}-photos`,
    bien: `${uid}-bien`,
    energie: `${uid}-energie`,
    honoraires: `${uid}-honoraires`,
    visite: `${uid}-visite`,
  };
  const grand = useGrandEcran();
  // Aucune photo chargeable : pas de bloc photo vide, une ligne « Photos sur
  // demande » sous le surtitre « Le bien » (la référence est déjà en tête).
  const etat = useEtatPhotos();
  const sansPhoto = bien.photos.every((p) => etat(p.url) === "ko");
  const onglets = mode === "panneau" && grand;
  const [visite, setVisite] = useState(false);
  const [copie, setCopie] = useState("");
  const [origine, setOrigine] = useState("");
  useEffect(() => {
    setOrigine(window.location.origin);
  }, []);
  const zoneVisite = useRef<HTMLDivElement>(null);
  const zoneActions = useRef<HTMLDivElement>(null);
  const barreVisible = useHorsEcran(zoneActions);
  const page = mode === "page";
  const H1 = page ? "h1" : "h2";
  const H2 = page ? "h2" : "h3";

  const ouvrirVisite = (defiler: boolean) => {
    setVisite(true);
    requestAnimationFrame(() => {
      const zone = zoneVisite.current;
      if (!zone) return;
      if (defiler)
        zone.scrollIntoView({
          block: "start",
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "auto"
            : "smooth",
        });
      zone.querySelector<HTMLElement>("input")?.focus({ preventScroll: true });
    });
  };

  const copier = async () => {
    const url = `${window.location.origin}${bien.href}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopie("Lien copié.");
    } catch {
      setCopie(url);
    }
    window.setTimeout(() => setCopie(""), 4000);
  };

  const wa = origine
    ? whatsappHref(view.reference, `${origine}${bien.href}`)
    : null;
  const sous = sousTitre(bien, mesures(bien));

  const sections: { id: string; label: string; contenu: ReactNode }[] = [
    {
      id: ids.bien,
      label: "Le bien",
      contenu: (
        <>
          {sansPhoto ? (
            <p className={`${f.surDemande} ${s.num}`}>
              Photos sur demande au{" "}
              <a className={`${s.u} ${s.nowrap}`} href={agency.phone.href}>
                {agency.phone.display}
              </a>
            </p>
          ) : null}
          <LeBien faits={view.facts} paragraphes={view.paragraphs} />
        </>
      ),
    },
    {
      id: ids.energie,
      label: "Énergie",
      contenu: (
        <Energie
          dpe={view.energy.dpe}
          ges={view.energy.ges}
          costs={view.energy.costs}
          Titre={null}
        />
      ),
    },
    {
      id: ids.honoraires,
      label: "Honoraires et copropriété",
      contenu: <Honoraires lignes={view.feeLines} copro={view.copro} H={H2} />,
    },
  ];

  return (
    <article
      className={f.fiche}
      data-mode={mode}
      data-sans-photo={sansPhoto ? "" : undefined}
      aria-labelledby={ids.titre}
    >
      {entete}

      <div className={f.tete}>
        <p className={`${f.ref} ${s.num}`}>
          <span>Réf. {view.reference}</span>
          <span className={f.repere}>
            {view.transaction === "LOCATION" ? "Location" : "Vente"}
          </span>
          {view.isExclusive ? (
            <span className={f.exclu}>Exclusivité</span>
          ) : null}
          {view.statusLabel ? (
            <span className={f.statut}>{view.statusLabel}</span>
          ) : null}
        </p>
        <H1 id={ids.titre} className={f.titreBien} tabIndex={-1}>
          {view.title}
        </H1>
        {sous ? <p className={f.sousTitre}>{sous}</p> : null}
        {view.place ? <p className={f.lieu}>{view.place}</p> : null}

        {view.priceAmount ? (
          <div className={f.prixBloc}>
            <p className={`${f.prix} ${s.serif} ${s.num}`}>
              {view.priceAmount.replace(/ /g, " ")}
              {view.priceSuffix ? <small> {view.priceSuffix}</small> : null}
            </p>
            {view.feeLines.length ? (
              <ul className={f.fees}>
                {view.feeLines.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}

        <EnergieCompacte
          dpe={view.energy.dpe}
          ges={view.energy.ges}
          costs={view.energy.costs}
        />

        <div className={f.actions} ref={zoneActions}>
          <button
            type="button"
            className={s.btn}
            aria-expanded={visite}
            aria-controls={ids.visite}
            onClick={() => (visite ? setVisite(false) : ouvrirVisite(false))}
          >
            Demander une visite
          </button>
          <a
            className={`${s.btnLigne} ${s.num}`}
            href={agency.phone.href}
            aria-label={`Appeler le cabinet au ${agency.phone.display}`}
          >
            {agency.phone.display}
          </a>
        </div>
        <p className={f.liensBien}>
          {wa ? (
            <a className={s.u} href={wa} target="_blank" rel="noopener">
              Écrire sur WhatsApp
            </a>
          ) : null}
          <button
            type="button"
            className={`${s.u} ${f.texte}`}
            onClick={copier}
          >
            Copier le lien du bien
          </button>
          <output className={f.copie}>{copie}</output>
        </p>

        <div
          id={ids.visite}
          ref={zoneVisite}
          className={f.visite}
          hidden={!visite}
        >
          {visite ? (
            <FormulaireVisite
              reference={view.reference}
              bien={nommer(view.head)}
              Titre={H2}
            />
          ) : null}
        </div>
      </div>

      {sansPhoto ? null : (
        <section id={ids.photos} className={f.blocPhotos} aria-label="Photos">
          <Photos
            photos={bien.photos}
            priorite={page}
            sizes={
              page
                ? "(min-width: 1024px) 60vw, 100vw"
                : "(min-width: 1024px) 56vw, 100vw"
            }
          />
        </section>
      )}

      {onglets ? (
        <Onglets sections={sections} />
      ) : (
        <div className={f.sections}>
          {sections.map((x) => (
            <section
              key={x.id}
              id={x.id}
              className={f.section}
              aria-labelledby={`${x.id}-t`}
            >
              <H2 id={`${x.id}-t`} className={s.cap}>
                {x.label === "Énergie" ? "Performance énergétique" : x.label}
              </H2>
              {x.contenu}
            </section>
          ))}
        </div>
      )}

      {page ? (
        <div className={f.blocAlerte}>
          <FormulaireAlerte
            Titre={H2}
            intro="Ce bien ne vous convient pas tout à fait ? Laissez votre e-mail : nous vous écrivons quand un nouveau bien entre au registre."
          />
        </div>
      ) : null}

      {/* Sous 1024 px : appeler ou demander la visite, en un geste, une fois
          les boutons de la tête sortis de l'écran. */}
      <div
        className={f.barreBas}
        data-barre-bas
        data-visible={barreVisible || undefined}
        inert={!barreVisible}
      >
        <a className={`${s.btnLigne} ${s.num}`} href={agency.phone.href}>
          Appeler
        </a>
        <button
          type="button"
          className={s.btn}
          onClick={() => ouvrirVisite(true)}
        >
          Visite
        </button>
      </div>
    </article>
  );
}

function LeBien({
  faits,
  paragraphes,
}: {
  faits: Fact[];
  paragraphes: string[];
}) {
  return (
    <div className={f.leBien}>
      {faits.length ? (
        <dl className={`${f.faits} ${s.num}`}>
          {faits.map((x) => (
            <div key={x.label}>
              <dt>{x.label}</dt>
              <dd>{x.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {paragraphes.length ? (
        <div className={f.texteBien}>
          {paragraphes.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function Honoraires({
  lignes,
  copro,
  H,
}: {
  lignes: string[];
  copro: Fact[];
  H: "h2" | "h3";
}) {
  const Sous = H === "h2" ? "h3" : "h4";
  return (
    <div className={f.honoraires}>
      {lignes.length ? (
        <ul className={f.fees}>
          {lignes.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      ) : null}
      <p className={f.mention}>
        Le détail de nos honoraires figure dans notre{" "}
        <Link className={s.u} href={liens.honoraires}>
          barème
        </Link>
        .
      </p>
      {copro.length ? (
        <>
          <Sous className={f.sousCap}>Copropriété et charges</Sous>
          <dl className={`${f.faits} ${s.num}`}>
            {copro.map((x) => (
              <div key={x.label}>
                <dt>{x.label}</dt>
                <dd>{x.value}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : null}
    </div>
  );
}

/** Onglets ARIA : flèches gauche et droite, Début, Fin. */
function Onglets({
  sections,
}: {
  sections: { id: string; label: string; contenu: ReactNode }[];
}) {
  const [actif, setActif] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const aller = (k: number) => {
    const n = (k + sections.length) % sections.length;
    setActif(n);
    refs.current[n]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") aller(actif + 1);
    else if (e.key === "ArrowLeft") aller(actif - 1);
    else if (e.key === "Home") aller(0);
    else if (e.key === "End") aller(sections.length - 1);
    else return;
    e.preventDefault();
  };
  return (
    <div className={f.onglets}>
      <div role="tablist" aria-label="Détails du bien" className={f.tablist}>
        {sections.map((x, k) => (
          <button
            key={x.id}
            ref={(el) => {
              refs.current[k] = el;
            }}
            type="button"
            role="tab"
            id={`${x.id}-tab`}
            aria-selected={k === actif}
            aria-controls={x.id}
            tabIndex={k === actif ? 0 : -1}
            className={f.tab}
            onClick={() => setActif(k)}
            onKeyDown={onKey}
          >
            {x.label}
          </button>
        ))}
      </div>
      {sections.map((x, k) => (
        <div
          key={x.id}
          id={x.id}
          role="tabpanel"
          aria-labelledby={`${x.id}-tab`}
          className={f.tabpanel}
          data-actif={k === actif || undefined}
        >
          {k === actif ? x.contenu : null}
        </div>
      ))}
    </div>
  );
}
