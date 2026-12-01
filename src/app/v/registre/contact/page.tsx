import type { Metadata } from "next";
import { agency } from "@/lib/agency";
import { getProperty } from "@/lib/api/properties";
import { referenceLabel, toPropertyView } from "@/lib/property/view";
import { isObjet, OBJETS, type Objet } from "@/socle/contact/sujets";
import type { BienCite } from "@/socle/contact/useFormulaireContact";
import {
  listViews,
  offreDe,
  photoAccrochage,
  serifSpaces,
} from "@/socle/donnees";
import s from "@/variantes/registre/base.module.css";
import { liens, rue } from "@/variantes/registre/donnees";
import { FormulaireContact } from "@/variantes/registre/formulaires/Contact";
import pg from "@/variantes/registre/pages.module.css";

// Contact : le numéro d'abord (en clair, le plus simple), l'adresse et les
// horaires, puis le formulaire. Depuis un bien (`?ref=10.131`), l'objet
// « Un bien en particulier » est choisi et le bien rappelé en une ligne.
// « Une recherche de location » n'est proposée que si un bien est à louer.

export const metadata: Metadata = {
  title: "Contact, 117 boulevard Voltaire, Asnières-sur-Seine",
};

function lireReference(raw: string | string[] | undefined): string | undefined {
  const value = (typeof raw === "string" ? raw : "").trim();
  return /^[\p{L}\d.\-_/ ]{1,40}$/u.test(value) ? value : undefined;
}

async function bienDe(reference: string | undefined) {
  if (!reference) return null;
  try {
    const p = await getProperty(reference);
    return p ? toPropertyView(p) : null;
  } catch (error) {
    console.error(error);
    return null;
  }
}

export default async function ContactRegistre({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const reference = lireReference(params.ref ?? params.bien);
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
        : undefined;
  const photo = view ? photoAccrochage(view) : undefined;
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
    ? `Bonjour, je souhaite visiter le bien réf. ${view.reference}.`
    : undefined;

  return (
    <div className={`${s.w} ${pg.page}`}>
      <div className={pg.tetePage}>
        <p className={pg.surtitre}>Contact</p>
        <h1 className={`${s.serif} ${pg.phrase}`}>
          Le plus simple est de nous appeler.
        </h1>
      </div>
      <div className={pg.contactPage}>
        <div className={`${pg.coordonnees} ${s.num}`}>
          <section aria-labelledby="tel-t">
            <h2 id="tel-t" className={s.cap}>
              Téléphone
            </h2>
            <a className={pg.telGrand} href={agency.phone.href}>
              {agency.phone.display}
            </a>
          </section>
          <section aria-labelledby="adresse-t">
            <h2 id="adresse-t" className={s.cap}>
              Au cabinet
            </h2>
            <address>
              {rue}
              <br />
              {agency.address.postalCode} {agency.address.city}
            </address>
            <a className={s.u} href={agency.mapsDirections}>
              Itinéraire
            </a>
          </section>
          <section aria-labelledby="horaires-t">
            <h2 id="horaires-t" className={s.cap}>
              Horaires
            </h2>
            <dl className={pg.heures}>
              {agency.hours.map((h) => (
                <div key={h.days}>
                  <dt>{h.days}</dt>
                  <dd>{h.time}</dd>
                </div>
              ))}
            </dl>
          </section>
          {agency.email ? (
            <section aria-labelledby="mail-t">
              <h2 id="mail-t" className={s.cap}>
                E-mail
              </h2>
              <a className={s.u} href={`mailto:${agency.email}`}>
                {agency.email}
              </a>
            </section>
          ) : null}
        </div>
        <FormulaireContact
          key={`${objet ?? ""}|${reference ?? ""}`}
          objets={objets}
          objet={objet}
          reference={reference}
          message={message}
          bien={bien}
        />
      </div>
    </div>
  );
}
