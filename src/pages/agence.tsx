import { Page } from '../composants/Page';
import { Pied } from '../composants/Pied';
import { Photo } from '../composants/Photo';
import { euros } from '../donnees/biens';
import { filAriane } from '../donnees/site';
import { type Habillage, habille } from '../habillage';

export const config: object = { unstable_runtimeJS: false }; // page sans React chez le visiteur : HTML et petits scripts de public/js
export const getStaticProps = () => ({ props: habille('agence trait-fin', ['agence'], 'agence') });

// Barème du 16 janvier 2026 : prix maximal de la tranche, forfait en euros ou taux en %. Le calcul de public/js/agence.js utilise le même
const TRANCHES: [number, number, boolean?][] = [[53000, 4000], [100000, 5000], [250000, 5, true], [700000, 4.5, true], [Infinity, 3.5, true]];

export default function Agence(habillage: Habillage) {
  return (
    <Page page="/agence" habillage={habillage} titre="Notre agence et nos honoraires à Asnières, Cabinet Rimbault"
      description="Notre agence du 117 boulevard Voltaire à Asnières-sur-Seine : la vente étape par étape, le barème de nos honoraires, nos horaires et les avis de nos clients."
      donnees={[filAriane(['Notre agence', '/agence'])]}>
      <main>
        <svg className="fil" aria-hidden="true"><path className="p" /><g id="details" /></svg>
        <section className="tete-agence" id="contenu">
          <h1>Notre agence,{' '}<br />au 117 boulevard Voltaire</h1>
          <div className="facade" id="photo"><Photo nom="devanture-ia-noir-et-blanc-large" petit="devanture-ia-noir-et-blanc" alt="La devanture de notre agence, au 117 boulevard Voltaire" place="pleine" vite /></div>
          <div className="texte">
            <p>Depuis 2009, nous vendons et louons à Asnières, dans ses environs et à Paris. Poussez la porte, nous vous recevons.</p>
            <div className="actions"><a className="btn" href="#contact">Passer nous voir</a><a className="btn trait" href="tel:+33173645610">01 73 64 56 10</a></div>
          </div>
          <dl>
            <div><dt>Le lundi</dt><dd>Sur rendez-vous</dd></div>
            <div><dt>Du mardi au vendredi</dt><dd>9 h à 19 h</dd></div>
            <div><dt>Le samedi</dt><dd>9 h à 18 h</dd></div>
          </dl>
        </section>
        <section className="qui">
          <h2>Un seul interlocuteur, du premier appel à la signature</h2>
          <div>
            <p>Vous n’avez jamais à raconter votre projet deux fois.</p>
            <p>Nous vendons des logements et des commerces, et nous trouvons des locataires. Nous n’assurons pas la gestion locative.</p>
          </div>
        </section>
        <section className="ligne" id="etapes">
          <h2>Vendre avec nous, étape par étape</h2>
          <ol>
            <li>
              <h3>Vous nous appelez</h3>
              <p>Vous nous parlez de votre bien, de vos délais et de votre projet.</p>
            </li>
            <li>
              <h3>Nous visitons votre bien</h3>
              <p>L’étage, la lumière, l’état de l’immeuble&nbsp;: tout ce qu’un calcul en ligne ne voit pas.</p>
            </li>
            <li>
              <h3>Vous recevez notre avis de valeur</h3>
              <p>Il est gratuit. Délai&nbsp;: à compléter.</p>
            </li>
            <li>
              <h3>Nous publions l’annonce</h3>
              <p>Dans notre vitrine, sur ce site et sur les grands portails.</p>
            </li>
            <li>
              <h3>Nous organisons les visites</h3>
              <p>Nous accueillons chaque visiteur et nous vous transmettons les offres.</p>
            </li>
            <li>
              <h3>Vous signez chez le notaire</h3>
              <p>Nous suivons votre dossier jusqu’à ce jour-là.</p>
            </li>
          </ol>
          <div className="actions"><a className="btn" href="/estimer">Faire estimer votre bien</a></div>
        </section>
        <section className="honoraires" id="honoraires">
          <h2>Nos honoraires</h2>
          <p className="intro">Barème en vigueur depuis le 16 janvier 2026, toutes taxes comprises. Chaque annonce précise qui paie.</p>
          <div className="calcul">
            <div><label htmlFor="prix">Si votre bien se vend</label><output className="prix" htmlFor="prix" id="dit" /><input type="range" id="prix" min="50000" max="900000" step="5000" defaultValue="300000" /></div>
            <div>
              <p id="part" role="status" />
              <div className="actions"><a className="btn" href="/estimer">Faire estimer votre bien</a></div>
            </div>
          </div>
          <div className="bareme">
            <div>
              <h3>Pour une vente</h3>
              <p>À la charge du vendeur ou de l’acquéreur, selon le mandat. Un seul taux s’applique&nbsp;: celui de la tranche du prix de vente. Quand l’acquéreur paie, nos annonces l’indiquent en pourcentage du prix hors honoraires&nbsp;: le chiffre est donc un peu plus élevé, pour le même montant.</p>
              <dl id="tranches">{TRANCHES.map(([max, v, taux], i) => { const min = i && euros(TRANCHES[i - 1][0]); return <div key={i}><dt>{!i ? `Jusqu’à ${euros(max)}` : max === Infinity ? `Au-delà de ${min}` : `De ${euros(TRANCHES[i - 1][0] + 1)} à ${euros(max)}`}</dt><dd>{taux ? `${String(v).replace('.', ',')} % maximum` : `Forfait de ${euros(v)}`}</dd></div>; })}</dl>
            </div>
            <div>
              <h3>Pour une location</h3>
              <p>Logement ou local professionnel.</p>
              <dl>
                <div><dt>Propriétaire, recherche du locataire</dt><dd>8,5 % du loyer annuel hors charges</dd></div>
                <div><dt>Locataire, dossier et bail</dt><dd>12,10 € par m²</dd></div>
                <div><dt>Locataire, état des lieux</dt><dd>3,03 € par m²</dd></div>
                <div><dt>Local commercial, à la charge du preneur</dt><dd>12 % du loyer hors charges des trois premières années</dd></div>
              </dl>
            </div>
          </div>
        </section>
        <section className="paroles" id="avis">
          <h2>Ils ont poussé la porte</h2>
          <figure className="grande"><blockquote>«&nbsp;Les conseils, la qualité d'écoute et les capacités de négociateur de M. Rimbault sont précieux. Grand merci à lui pour les deux dossiers qu'il a menés à bien pour nous.&nbsp;»</blockquote><figcaption>Philippe P., avril 2026</figcaption></figure>
          <div>
            <figure><blockquote>«&nbsp;Accompagnement d'exception. Vous ne serez pas déçu. Nous avons pu faire cette transaction à distance car n'habitant pas la même ville. Présent, à l'écoute, trouve des solutions. Confiance +++. Merci pour tout&nbsp;»</blockquote><figcaption>Pierre B., juillet 2026</figcaption></figure>
            <figure><blockquote>«&nbsp;Merci Monsieur Rimbault, vous m'avez très bien conseillée et rassurée pour l'achat de mon appartement. Tout le processus d'achat, des visites à la signature chez le notaire s'est très bien passé, en toute confiance. Très belle année 2025.&nbsp;»</blockquote><figcaption>Delba C., pour un achat en 2024</figcaption></figure>
          </div>
          <p className="google"><b>4,9/5</b>, d’après 35 avis.{' '}<a className="lien" href="https://www.google.com/search?q=cabinet+rimbault+asnieres+avis" target="_blank" rel="noopener">Lire tous les avis sur Google</a></p>
        </section>
        <section className="fin" id="contact">
          <div className="fond" />
          <div className="contact">
            <div>
              <h2>Passez nous voir</h2>
              <p>117 boulevard Voltaire<br />92600 Asnières-sur-Seine</p>
              <p>Le lundi, sur rendez-vous<br />Du mardi au vendredi, de 9 h à 19 h<br />Le samedi, de 9 h à 18 h</p>
              <p><a className="lien" href="https://www.google.com/maps/dir/?api=1&amp;destination=117+boulevard+Voltaire+92600+Asnieres-sur-Seine" target="_blank" rel="noopener">Voir l’itinéraire</a><br /><a className="lien" href="tel:+33173645610">01 73 64 56 10</a></p>
            </div>
            <form noValidate>
              <h3 className="grand">Ou écrivez-nous</h3>
              <label className="ch">Votre nom<input name="nom" autoComplete="name" required /></label>
              <label className="ch">Votre téléphone ou votre e-mail<input name="joindre" required /></label>
              <label className="ch grand">Votre message<textarea name="message" rows={4} /></label>
              <p className="grand usage">Nous vous répondons sous 48 h ouvrées. Vos informations servent uniquement à traiter votre demande.{' '}<a className="lien" href="/confidentialite">En savoir plus</a></p>
              <div className="grand envoi">
                <button className="btn creme">Envoyer votre message</button>
                <p className="etat" id="etat" role="status" />
              </div>
            </form>
          </div>
          <Pied />
        </section>
      </main>
    </Page>
  );
}
