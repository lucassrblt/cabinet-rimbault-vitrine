import { Page } from '../composants/Page';
import { Pied } from '../composants/Pied';
import { Photo } from '../composants/Photo';
import { Carte, Classe, legende, Pastilles, Taille, Titre } from '../composants/Bien';
import type { Bien } from '../donnees/biens';
import { FRAICHEUR, lire } from '../donnees/direct';
import { AVIS_GOOGLE } from '../donnees/site';
import { type Habillage, habille } from '../habillage';

export const config: object = { unstable_runtimeJS: false }; // page sans React chez le visiteur : HTML et petits scripts de public/js
export const getStaticProps = async () => { const { liste, ventes } = await lire(); return { props: { ...habille('trait-fin', [], 'trait'), liste, ventes }, revalidate: FRAICHEUR }; };

export default function Accueil({ liste: LISTE, ventes: VENTES, ...habillage }: Habillage & { liste: Bien[]; ventes: string[][] }) {
  // Trois biens mis en avant, deux autres, puis un lien vers la liste complète
  const UNE = LISTE.slice(0, 3), AUTRES = LISTE.slice(3, 5), LOUER = LISTE.filter(b => b.loc).length;
  return (
    <Page page="/" habillage={habillage} titre="Agence immobilière à Asnières-sur-Seine, Cabinet Rimbault"
      description="Acheter, vendre ou louer à Asnières-sur-Seine avec une agence de quartier ouverte depuis 2009, au 117 boulevard Voltaire. Honoraires affichés, avis de valeur gratuit.">
      <main>
        <svg className="fil" id="fil" aria-hidden="true"><g id="details" /><path className="p" /></svg>
        <section className="tete" id="contenu">
          <div><h1>Votre agence de quartier à Asnières, depuis 2009</h1><p>Située au 117 boulevard Voltaire, notre agence vous accompagne dans tous vos projets immobiliers&nbsp;: estimation, vente, achat et location de biens à Asnières-sur-Seine et ses environs.</p><div className="actions"><a className="btn" href="#biens">Voir nos biens</a><a className="btn trait" href="/estimer">Faire estimer votre bien</a></div><a className="lien note" href={AVIS_GOOGLE} target="_blank" rel="noopener"><b>4,9/5</b>, d’après 35 avis Google</a></div>
          <div className="ph" data-fil="d"><Photo nom="bien1" alt="Séjour" place="tete" vite /></div>
        </section>
        <section className="titre" id="biens">
          <h2>Nos biens à Asnières</h2>
        </section>
        <section id="liste">
          {UNE.map((b, n) => (
            <article className="paire" key={b.id}><div className="ph" data-fil={n % 2 ? 'g' : 'd'} {...(n === 0 ? { 'data-cheminee': '.74' } : n === 2 ? { 'data-marches': '' } : {})}><a href={b.url} tabIndex={-1} aria-hidden="true"><Photo nom={b.ph[0]} alt={legende(b)} place="paire" /></a></div><div><Pastilles b={b} /><h2><a href={b.url}><Titre b={b} /></a></h2><Taille b={b} /><p>{b.pres}</p><p className="desc">{b.court}</p>{b.infos && <p className="infos">{b.infos}</p>}<strong>{b.prix}</strong><p className="hon">{b.hon}</p><Classe b={b} /><div className="actions"><a className="btn" href="#contact" data-projet="visiter" data-message={`Je souhaite visiter ce bien : ${b.nom}.`}>Demander une visite</a><a className="btn trait" href={b.url}>Voir le bien</a></div></div></article>
          ))}
        </section>
        <section className="autres" id="autres" data-fil="droit">
          <div className="tete-autres">
            <h2>Nos autres biens</h2>
            <div className="actions"><a className="btn" href="/biens" id="combien">{`Voir nos ${LISTE.length} biens`}</a></div>
          </div>
          {AUTRES.map(b => <Carte b={b} key={b.id} />)}
          <div className="cherche">
            <h3>Vous cherchez une location&nbsp;?</h3>
            <p>{!LOUER ? 'Nous n’avons pas de bien à louer en ce moment. Décrivez-nous votre recherche.' : `Nous avons ${LOUER} ${LOUER > 1 ? 'biens' : 'bien'} à louer en ce moment.`}</p>
            <div className="actions">{LOUER ? <a className="btn trait" href="/biens#a-louer">{`Voir ${LOUER > 1 ? 'nos locations' : 'notre location'}`}</a> : <a className="btn trait" href="#contact" data-projet="locataire" data-message="Je cherche un bien à louer : ">Décrire votre recherche</a>}</div>
          </div>
        </section>
        <section className="rue" id="cabinet">
          <h2>Notre agence, au 117 boulevard Voltaire</h2>
          <p className="intro">Nous sommes à vos côtés depuis 2009 pour réaliser vos projets.</p>
          <div className="place" data-fil="rue" />
          <dl>
            <div><dt>Un seul interlocuteur</dt><dd>De votre premier appel à la signature.</dd></div>
            <div><dt>Des honoraires affichés</dt><dd>Sur chaque annonce et dans{' '}<a className="lien" href="/agence#honoraires">notre barème</a>.</dd></div>
            <div><dt>Une réponse sous 48 h ouvrées</dt><dd>Pour une visite comme pour une estimation.</dd></div>
          </dl>
          <div className="actions"><a className="btn trait" href="/agence">Découvrir notre agence</a></div>
        </section>
        <section className="titre haut" id="avis">
          <h2>Ce que nos clients disent de nous</h2>
          <p className="note-avis"><b>4,9/5</b>, d’après 35 avis Google</p>
        </section>
        <section className="avis">
          <figure data-fil="g" data-marge="44"><blockquote>«&nbsp;M. Rimbault nous a accompagné sur notre projet d'achat. C'est un excellent professionnel qui s'est montré d'une grande disponibilité et de très bon conseil. Chaleureusement recommandé&nbsp;!&nbsp;»</blockquote><figcaption><b>Pour un achat</b><br />Sebastien B., octobre 2026</figcaption></figure>
          <figure data-fil="d" data-marge="44"><blockquote>«&nbsp;Monsieur Rimbault, nous a accompagné dans le cadre de la vente de notre appartement à Colombes. Excellent professionnel, à l'écoute de ses clients, patient, efficace, discret et très respectueux de sa clientèle. Nous le recommandons vivement&nbsp;!&nbsp;»</blockquote><figcaption><b>Pour une vente</b><br />Guillaume C., août 2024</figcaption></figure>
          <figure data-fil="g" data-marge="44"><blockquote>«&nbsp;Nous recommandons vivement le Cabinet Rimbault, qui depuis 10 ans nous aide avec la mise en location de notre appartement. Monsieur Rimbault est réactif et toujours à l'écoute en vue de satisfaire ses clients.&nbsp;»</blockquote><figcaption><b>Pour une location</b><br />Valerie G., mars 2023</figcaption></figure>
        </section>
        <section className="tous fin-avis"><a className="btn trait" href={AVIS_GOOGLE} target="_blank" rel="noopener">Lire tous les avis sur Google</a></section>
        {VENTES.length > 0 && <section className="vendus" id="vendus" data-fil="bord">
          <h2>Nos dernières ventes</h2>
          <ul>{VENTES.map(([q, t, m], i) => <li key={i}><b>{q}</b><span>{t}</span><span>{m}</span></li>)}</ul>
        </section>}
        <section className="louer" id="louer">
          <div className="bloc" data-fil="g" data-marge="0" data-cheminee=".7">
            <h2>Vous louez votre bien&nbsp;?</h2>
            <div>
              <p>Nous trouvons votre locataire&nbsp;: annonce, visites, étude des dossiers et signature du bail.</p>
              <p>Honoraires du propriétaire&nbsp;: 8,5&nbsp;% du loyer annuel hors charges.{' '}<a className="lien" href="/agence#honoraires">Voir le barème</a></p>
              <p>Notre agence n’assure pas la gestion locative.</p>
              <div className="actions"><a className="btn" href="#contact" data-projet="bailleur" data-message="Je souhaite mettre mon bien en location.">Parler de votre location</a></div>
            </div>
          </div>
        </section>
        <section className="fin" id="vendre">
          <div className="fond" />
          <div className="vente">
            <div>
              <h2>Vous vendez&nbsp;?</h2>
              <ol>
                <li>Nous visitons votre bien.</li>
                <li>Nous vous remettons un avis de valeur gratuit, sous 48&nbsp;h après la visite.</li>
                <li>Nous vous accompagnons jusqu’à la signature chez le notaire.</li>
              </ol>
              <div className="actions"><a className="btn creme" href="/estimer">Faire estimer votre bien</a></div>
            </div>
            <svg className="plan" viewBox="0 0 640 470" aria-hidden="true"><path className="entree" pathLength={1} d="M300 -260V8" /><path className="murs" pathLength={1} d="M300 8H620Q632 8 632 20V450Q632 462 620 462H400M330 462H20Q8 462 8 450V20Q8 8 20 8H300M300 8V150M300 220V300H8M300 300H410M480 300H632M480 300V462" /><path className="det" pathLength={1} d="M330 462V392A70 70 0 0 1 400 462" /><path className="det" pathLength={1} d="M300 150H230A70 70 0 0 0 300 220" /><path className="det" pathLength={1} d="M410 300V370A70 70 0 0 0 480 300" /><path className="det" pathLength={1} d="M40 330H150V440H40ZM40 365H150M50 338H90V358H50ZM100 338H140V358H100Z" /><path className="det" pathLength={1} d="M400 60H560V110H400ZM440 150H520V200H440Z" /><path className="det" pathLength={1} d="M24 24H70V200H24M24 70H70M24 130H70" /><path className="det" pathLength={1} d="M510 330H610V375H510ZM612 428A17 17 0 1 0 611 429" /><text x="165" y="170">Cuisine</text><text x="470" y="250">Séjour</text><text x="225" y="395">Chambre</text><text x="535" y="435">Bain</text></svg>
          </div>
          <div className="contact" id="contact">
            <div>
              <h2>Écrivez-nous</h2>
              <p>Vous préférez appeler&nbsp;?<br /><a className="lien" href="tel:+33173645610">01 73 64 56 10</a></p>
            </div>
            <form noValidate><input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" hidden />
              <fieldset><legend>Votre projet</legend><label><input type="radio" name="projet" value="visiter" defaultChecked /><span>Acheter ou visiter</span></label><label><input type="radio" name="projet" value="vendre" /><span>Vendre</span></label><label><input type="radio" name="projet" value="bailleur" /><span>Mettre en location</span></label><label><input type="radio" name="projet" value="locataire" /><span>Chercher une location</span></label></fieldset>
              <label className="ch">Votre nom<input name="nom" autoComplete="name" maxLength={80} required /></label>
              <label className="ch">Votre téléphone ou votre e-mail<input name="joindre" required /></label>
              <label className="ch grand" id="adresse" hidden>Adresse et surface du bien<input name="adresse" autoComplete="street-address" /></label>
              <label className="ch grand">Votre message<textarea name="message" rows={4} maxLength={2000} /></label>
              <p className="grand usage">Nous vous répondons sous 48 h ouvrées. Vos informations servent uniquement à traiter votre demande.{' '}<a className="lien" href="/confidentialite">En savoir plus</a></p>
              <div className="grand envoi">
                <button className="btn creme">Envoyer votre demande</button>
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
