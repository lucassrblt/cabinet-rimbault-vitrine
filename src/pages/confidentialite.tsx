import { Page } from '../composants/Page';
import { Pied } from '../composants/Pied';
import { filAriane } from '../donnees/site';
import { type Habillage, habille } from '../habillage';

export const config: object = { unstable_runtimeJS: false }; // page sans React chez le visiteur : HTML et petits scripts de public/js
export const getStaticProps = () => ({ props: habille('legal', ['legal'], 'entete') });

export default function Confidentialite(habillage: Habillage) {
  return (
    <Page page="/confidentialite" habillage={habillage} titre="Confidentialité, Cabinet Rimbault"
      description="Les informations que nous recueillons sur ce site, leur usage, leur durée de conservation et vos droits."
      donnees={[filAriane(['Confidentialité', '/confidentialite'])]}>
      <main>
        <section className="tete-legale" id="contenu">
          <h1>Confidentialité</h1>
          <p>Ce que nous faisons des informations que vous nous envoyez, et comment garder la main dessus.</p>
        </section>
        <div className="texte">
          <nav aria-label="Sommaire">
            <ul>
              <li><a href="#qui">Qui en est responsable</a></li>
              <li><a href="#quoi">Ce que nous recueillons</a></li>
              <li><a href="#pourquoi">Pourquoi</a></li>
              <li><a href="#duree">Combien de temps</a></li>
              <li><a href="#acces">Qui y a accès</a></li>
              <li><a href="#cookies">Cookies</a></li>
              <li><a href="#droits">Vos droits</a></li>
            </ul>
          </nav>
          <div>
            <section id="qui">
              <h2>Qui en est responsable</h2>
              <p>Cabinet Rimbault, 117 boulevard Voltaire, 92600 Asnières-sur-Seine. Téléphone&nbsp;:{' '}<a className="lien" href="tel:+33173645610">01 73 64 56 10</a>. E-mail&nbsp;:{' '}<a className="lien" href="mailto:xrimbault@numericable.fr">xrimbault@numericable.fr</a>.</p>
            </section>
            <section id="quoi">
              <h2>Ce que nous recueillons</h2>
              <ul>
                <li><b>Demande de visite ou message</b>&nbsp;: votre nom, votre téléphone ou votre e-mail, votre message et le bien concerné.</li>
                <li><b>Recherche d’un bien</b>{' '}: les mêmes coordonnées et ce que vous nous décrivez, comme le type de bien, le quartier ou le budget.</li>
                <li><b>Demande d’estimation</b>&nbsp;: les mêmes coordonnées, le type et l’adresse du bien. Vos précisions, comme la surface, l’étage ou les travaux, sont facultatives.</li>
                <li><b>Informations techniques</b>&nbsp;: la page d’où part la demande et le type de navigateur utilisé.</li>
              </ul>
              <p>Sans moyen de vous joindre, nous ne pouvons pas répondre à votre demande. Pour une estimation, il nous faut aussi le type et l’adresse du bien.</p>
            </section>
            <section id="pourquoi">
              <h2>Pourquoi</h2>
              <p>Pour répondre à votre demande&nbsp;: organiser une visite, préparer une estimation, vous prévenir quand un bien correspond à votre recherche ou vous renseigner. Ce traitement repose sur les démarches que vous nous demandez avant un éventuel contrat. Pour les autres messages et la sécurité du site, il repose sur notre intérêt légitime à vous répondre et à prévenir les abus.</p>
              <p>Nous ne vendons pas vos informations. Nous ne vous démarchons pas par téléphone sans votre accord préalable.</p>
            </section>
            <section id="duree">
              <h2>Combien de temps</h2>
              <p>Trois ans au plus après votre dernier contact, si aucun contrat n’est signé.{' '}<mark>durée à confirmer</mark></p>
              <p>Si vous nous confiez un mandat, les documents sont conservés pendant la durée imposée par la loi.</p>
            </section>
            <section id="acces">
              <h2>Qui y a accès</h2>
              <p>Notre agence, et les prestataires techniques qui font fonctionner le site&nbsp;:</p>
              <ul>
                <li>Netlify, pour l’hébergement du site&nbsp;;</li>
                <li>Railway, pour la réception des demandes&nbsp;;</li>
                <li>Supabase, pour leur enregistrement&nbsp;;</li>
                <li>Resend, pour l’envoi des e-mails.</li>
              </ul>
              <p>Vos demandes sont enregistrées en Irlande, dans l’Union européenne.</p>
              <p>Ces prestataires peuvent aussi traiter certaines informations aux États-Unis. Netlify et Railway prévoient pour cela les clauses contractuelles types de la Commission européenne. Garanties de Supabase et de Resend&nbsp;:{' '}<mark>à compléter</mark>.</p>
            </section>
            <section id="cookies">
              <h2>Cookies</h2>
              <p>Ce site ne dépose aucun cookie publicitaire ni de mesure d’audience. Les liens vers Google Maps ouvrent le site de Google, qui applique ses propres règles.</p>
            </section>
            <section id="droits">
              <h2>Vos droits</h2>
              <p>Vous pouvez demander à consulter, corriger, effacer ou récupérer vos informations, en limiter l’usage ou vous y opposer. Écrivez-nous au 117 boulevard Voltaire, 92600 Asnières-sur-Seine, ou par e-mail&nbsp;:{' '}<a className="lien" href="mailto:xrimbault@numericable.fr">xrimbault@numericable.fr</a>. Nous vous répondons sous un mois.</p>
              <p>Si notre réponse ne vous convient pas, vous pouvez{' '}<a className="lien" href="https://www.cnil.fr/fr/plaintes" target="_blank" rel="noopener">adresser une plainte à la CNIL</a>.</p>
            </section>
          </div>
        </div>
        <section className="bas"><Pied /></section>
      </main>
    </Page>
  );
}
