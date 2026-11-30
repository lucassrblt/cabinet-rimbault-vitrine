import type { Metadata } from "next";
import { hoursLine } from "@/components/layout/typo";
import { agency } from "@/lib/agency";
import { getProperty } from "@/lib/api/properties";
import { referenceLabel, toPropertyView } from "@/lib/property/view";
import { isObjet, OBJETS, type Objet } from "@/socle/contact/sujets";
import type { BienCite } from "@/socle/contact/useFormulaireContact";
import { listViews, offreDe, photosFiche, serifSpaces } from "@/socle/donnees";
import s from "@/variantes/vitrine/base.module.css";
import { FormulaireContact } from "@/variantes/vitrine/contact/FormulaireContact";
import { bienVitrine } from "@/variantes/vitrine/donnees";
import { liens, messageAlerte, messageVisite } from "@/variantes/vitrine/liens";
import { Ouverture } from "@/variantes/vitrine/Ouverture";
import p from "@/variantes/vitrine/pages.module.css";
import { Titre } from "@/variantes/vitrine/Titre";

// Contact : le téléphone en grand (le plus simple), l'adresse et les horaires,
// puis le formulaire du socle. `?ref=` cite un bien (vignette, message de
// visite) ; `?alerte=1` prépare « Prévenez-moi du prochain bien » ; `?objet=`
// présélectionne l'objet. La location n'est proposée que si un bien en
// location est publié.

export const metadata: Metadata = {
  title: "Contact",
  description: `Appeler le ${agency.phone.display} ou nous écrire : le ${agency.name}, ${agency.address.street} à ${agency.address.city}.`,
};

function lireReference(raw: string | string[] | undefined): string | undefined {
  const value = (typeof raw === "string" ? raw : "").trim();
  return /^[\p{L}\d.\-_/ ]{1,40}$/u.test(value) ? value : undefined;
}

async function bienDe(reference: string | undefined) {
  if (!reference) return null;
  try {
    const property = await getProperty(reference);
    return property ? toPropertyView(property) : null;
  } catch (error) {
    console.error(error);
    return null;
  }
}

export default async function ContactVitrine({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const reference = lireReference(params.ref ?? params.bien);
  const alerte = params.alerte === "1";
  const [view, views] = await Promise.all([bienDe(reference), listViews()]);
  const objets: readonly Objet[] = offreDe(views).location
    ? OBJETS
    : OBJETS.filter((o) => o !== "location");
  const objetParam = typeof params.objet === "string" ? params.objet : "";
  const objet: Objet | undefined =
    isObjet(objetParam) && objets.includes(objetParam)
      ? objetParam
      : reference
        ? "bien"
        : alerte
          ? "autre"
          : undefined;
  const photo = view ? photosFiche(view)[0] : undefined;
  const bien: BienCite | null = view
    ? {
        reference: view.reference,
        referenceLabel: referenceLabel(view.reference),
        title: view.title,
        place: view.place,
        priceLabel: serifSpaces(view.priceLabel),
        href: liens.fiche(view.reference),
        image: photo ? { src: photo.url, alt: photo.alt } : null,
      }
    : null;
  const message = view
    ? messageVisite(bienVitrine(view))
    : alerte
      ? messageAlerte("")
      : undefined;
  const { street, postalCode, city } = agency.address;

  return (
    <div className={`${s.w} ${p.page}`}>
      <div className={p.contact}>
        <div className={p.contactTexte}>
          <Titre surtitre="Nous contacter">
            Le plus simple est de nous appeler.
          </Titre>
          <a className={`${p.telTresGrand} ${s.num}`} href={agency.phone.href}>
            {agency.phone.display}
          </a>
          <Ouverture className={p.petit} />
          <dl className={`${p.faits} ${p.faitsColonne} ${s.num}`}>
            <div>
              <dt>Adresse</dt>
              <dd>
                <address className={p.fait}>
                  {street}
                  <br />
                  {postalCode} {city}
                </address>
                <a className={s.u} href={agency.mapsDirections}>
                  Itinéraire
                </a>
              </dd>
            </div>
            <div>
              <dt>Horaires</dt>
              <dd>
                {agency.hoursConfirmed ? (
                  <ul className={p.horaires}>
                    {agency.hours.map((h) => (
                      <li key={h.days}>
                        <span>{h.days}</span> {hoursLine(h.time)}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span>À confirmer</span>
                )}
              </dd>
            </div>
            {agency.email ? (
              <div>
                <dt>E-mail</dt>
                <dd>
                  <a className={s.u} href={`mailto:${agency.email}`}>
                    {agency.email}
                  </a>
                </dd>
              </div>
            ) : null}
          </dl>
        </div>
        <div className={p.contactForm}>
          <FormulaireContact
            key={`${objet ?? ""}|${reference ?? ""}|${alerte}`}
            objets={objets}
            objet={objet}
            reference={reference}
            message={message}
            bien={bien}
          />
        </div>
      </div>
    </div>
  );
}
