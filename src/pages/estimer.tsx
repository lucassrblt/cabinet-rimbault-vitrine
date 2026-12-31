import { Page } from '../composants/Page';
import { Pied } from '../composants/Pied';
import { Photo } from '../composants/Photo';
import { filAriane } from '../donnees/site';
import { type Habillage, habille } from '../habillage';

export const config: object = { unstable_runtimeJS: false }; // page sans React chez le visiteur : HTML et petits scripts de public/js
export const getStaticProps = () => ({ props: habille('estimer', ['estimer'], 'estimer') });

export default function Estimer(habillage: Habillage) {
  return (
    <Page page="/estimer" habillage={habillage} titre="Faire estimer un appartement ou une maison à Asnières, Cabinet Rimbault"
      description="Avis de valeur gratuit et sans engagement à Asnières-sur-Seine et dans ses environs. Nous visitons votre bien avant de vous donner un prix."
      donnees={[filAriane(['Faire estimer', '/estimer'])]}>
      <main>
        <section className="demande" id="contenu">
          <div className="invite">
            <h1>Faire estimer votre bien</h1>
            <div>
              <p>Gratuit et sans engagement. Nous vous recontactons sous 48 h ouvrées pour convenir d’un rendez-vous d’estimation sur place.</p>
              <p>Vous préférez appeler&nbsp;?{' '}<a className="lien" href="tel:+33173645610">01 73 64 56 10</a></p>
            </div>
          </div>
          <div className="scene">
            <div className="ph"><Photo nom="bien1" alt="" place="pleine" vite /></div>
            <form noValidate>
              <input type="hidden" name="projet" value="estimation" /><input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" hidden />
              <div className="depart">
                <div><label htmlFor="adresse">Où se trouve votre bien&nbsp;?</label><textarea id="adresse" name="adresse" rows={1} autoComplete="street-address" placeholder="Numéro, rue et ville" required /></div>
                <button className="btn" type="button" id="continuer">Continuer</button>
              </div>
              <div className="deplie" id="suite" inert>
                <div>
                  <fieldset><legend tabIndex={-1}>C’est un bien de quel type&nbsp;?</legend><label><input type="radio" name="type" value="appartement" /><span><svg viewBox="0 0 120 100" aria-hidden="true"><path d="M30 92V12H90V92M18 92H102M52 92V74H68V92M44 28H54M66 28H76M44 44H54M66 44H76M44 60H54M66 60H76" /></svg>Appartement</span></label><label><input type="radio" name="type" value="maison" /><span><svg viewBox="0 0 120 100" aria-hidden="true"><path d="M12 92H108M24 92V46L60 14L96 46V92M50 92V66H70V92M78 30V16H88V39" /></svg>Maison</span></label><label><input type="radio" name="type" value="commerce" /><span><svg viewBox="0 0 120 100" aria-hidden="true"><path d="M12 92H108M20 92V42M100 92V42M14 42L24 16H96L106 42ZM32 78V54H66V78ZM76 92V54H90V92" /></svg>Local commercial</span></label></fieldset>
                  <label className="ch">Votre nom<input name="nom" autoComplete="name" maxLength={80} required /></label>
                  <label className="ch">Votre téléphone ou votre e-mail<input name="joindre" required /></label>
                  <label className="ch grand">Surface, étage, travaux, délais (facultatif)<textarea name="message" rows={2} maxLength={2000} /></label>
                  <div className="envoi grand">
                    <button className="btn">Demander une estimation</button>
                    <p className="usage">Vos informations servent uniquement à traiter votre demande.{' '}<a className="lien" href="/confidentialite">En savoir plus</a></p>
                    <p className="etat" role="status" />
                  </div>
                </div>
              </div>
            </form>
          </div>
        </section>
        <section className="visite">
          <div className="ph"><Photo nom="bien12" alt="" place="moitie" /></div>
          <div>
            <h2>Nous venons voir votre bien</h2>
            <p>L’étage, la lumière, l’état de l’immeuble&nbsp;: un calcul en ligne ne les voit pas.</p>
            <dl>
              <div><dt>Avant la visite</dt><dd>Nous vous rappelons pour fixer un rendez-vous. Dans le cadre de votre projet de vente, nous vous indiquons les documents à nous communiquer selon la loi ALUR.</dd></div>
              <div><dt>Après la visite</dt><dd>Vous recevez notre avis de valeur. Délai&nbsp;: 48&nbsp;h après la visite.</dd></div>
            </dl>
          </div>
        </section>
        <section className="temoin">
          <figure><blockquote>«&nbsp;Monsieur Rimbault, nous a accompagné dans le cadre de la vente de notre appartement à Colombes. Excellent professionnel, à l'écoute de ses clients, patient, efficace, discret et très respectueux de sa clientèle. Nous le recommandons vivement&nbsp;!&nbsp;»</blockquote><figcaption><b>Pour une vente</b><br />Guillaume C., août 2024</figcaption></figure>
          <p><a className="lien" href="/agence#etapes">Vendre avec nous, étape par étape</a><a className="lien" href="/agence#honoraires">Voir nos honoraires</a></p>
        </section>
        <section className="bas"><Pied /></section>
      </main>
    </Page>
  );
}
