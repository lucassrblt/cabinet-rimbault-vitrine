import { Page } from '../composants/Page';
import { Pied } from '../composants/Pied';
import { filAriane } from '../donnees/site';
import { type Habillage, habille } from '../habillage';

export const config: object = { unstable_runtimeJS: false }; // page sans React chez le visiteur : HTML et petits scripts de public/js
export const getStaticProps = () => ({ props: habille('legal', ['legal'], 'entete') });

export default function MentionsLegales(habillage: Habillage) {
  return (
    <Page page="/mentions-legales" habillage={habillage} titre="Mentions légales, Cabinet Rimbault"
      description="Éditeur, activité réglementée, médiateur et hébergeur du site de Cabinet Rimbault, agence immobilière à Asnières-sur-Seine."
      donnees={[filAriane(['Mentions légales', '/mentions-legales'])]}>
      <main>
        <section className="tete-legale" id="contenu">
          <h1>Mentions légales</h1>
          <p>Qui édite ce site, sous quelles garanties nous exerçons et à qui vous adresser en cas de litige.</p>
        </section>
        <div className="texte">
          <nav aria-label="Sommaire">
            <ul>
              <li><a href="#editeur">Éditeur du site</a></li>
              <li><a href="#activite">Activité réglementée</a></li>
              <li><a href="#garanties">Garantie et assurance</a></li>
              <li><a href="#mediateur">Médiateur de la consommation</a></li>
              <li><a href="#honoraires">Honoraires</a></li>
              <li><a href="#hebergeur">Hébergeur</a></li>
              <li><a href="#contenus">Textes et photos</a></li>
            </ul>
          </nav>
          <div>
            <section id="editeur">
              <h2>Éditeur du site</h2>
              <dl>
                <div><dt>Société</dt><dd>Cabinet Rimbault, société par actions simplifiée unipersonnelle (SASU) au capital de 4 000&nbsp;€</dd></div>
                <div><dt>Siège</dt><dd>117 boulevard Voltaire, 92600 Asnières-sur-Seine</dd></div>
                <div><dt>Immatriculation</dt><dd>RCS Nanterre 511 484 586</dd></div>
                <div><dt>TVA intracommunautaire</dt><dd>FR03 511 484 586</dd></div>
                <div><dt>Téléphone</dt><dd><a className="lien" href="tel:+33173645610">01 73 64 56 10</a></dd></div>
                <div><dt>E-mail</dt><dd><a className="lien" href="mailto:xrimbault@numericable.fr">xrimbault@numericable.fr</a></dd></div>
                <div><dt>Directeur de la publication</dt><dd>Xavier Rimbault, président</dd></div>
              </dl>
            </section>
            <section id="activite">
              <h2>Activité réglementée</h2>
              <p>Nous exerçons la profession d’agent immobilier, titre obtenu en France.</p>
              <dl>
                <div><dt>Carte professionnelle</dt><dd>CPI 9201 2018 000 024 838, «&nbsp;Transactions sur immeubles et fonds de commerce&nbsp;»</dd></div>
                <div><dt>Délivrée par</dt><dd>CCI Paris Île-de-France, adresse{' '}<mark>à compléter</mark></dd></div>
                <div><dt>Règles applicables</dt><dd>Loi n° 70-9 du 2 janvier 1970, décret n° 72-678 du 20 juillet 1972 et code de déontologie (décret n° 2015-1090 du 28 août 2015), consultables sur{' '}<a className="lien" href="https://www.legifrance.gouv.fr" target="_blank" rel="noopener">Légifrance</a></dd></div>
              </dl>
            </section>
            <section id="garanties">
              <h2>Garantie et assurance</h2>
              <dl>
                <div><dt>Garantie financière</dt><dd>Lloyd’s France SAS, 8-10 rue Lamennais, 75008 Paris{' '}<mark>à confirmer</mark></dd></div>
                <div><dt>Maniement de fonds</dt><dd>Notre agence ne reçoit ni ne détient de fonds, effets ou valeurs, en dehors de ses honoraires</dd></div>
                <div><dt>Assurance responsabilité civile professionnelle</dt><dd>Assureur, adresse et zone couverte&nbsp;:{' '}<mark>à compléter</mark></dd></div>
              </dl>
            </section>
            <section id="mediateur">
              <h2>Médiateur de la consommation</h2>
              <p>Un désaccord&nbsp;? Écrivez-nous d’abord. Si notre réponse ne vous convient pas, vous pouvez saisir gratuitement le médiateur dont nous dépendons.</p>
              <dl>
                <div><dt>Médiateur</dt><dd>Nom, adresse et site&nbsp;:{' '}<mark>à compléter</mark></dd></div>
              </dl>
            </section>
            <section id="honoraires">
              <h2>Honoraires</h2>
              <p>Notre barème est affiché sur la page{' '}<a className="lien" href="/agence#honoraires">Notre agence</a>.</p>
            </section>
            <section id="hebergeur">
              <h2>Hébergeur</h2>
              <dl>
                <div><dt>Site</dt><dd>Netlify, Inc., 101 2nd Street, San Francisco, CA 94105, États-Unis</dd></div>
                <div><dt>Téléphone</dt><dd><mark>à compléter</mark></dd></div>
              </dl>
            </section>
            <section id="contenus">
              <h2>Textes et photos</h2>
              <p>Les textes et les photos de ce site ne peuvent pas être repris sans notre accord écrit. Crédits des photos&nbsp;:{' '}<mark>à compléter</mark>.</p>
            </section>
          </div>
        </div>
        <section className="bas"><Pied /></section>
      </main>
    </Page>
  );
}
