import { Page } from '../composants/Page';
import { Pied } from '../composants/Pied';
import { Carte } from '../composants/Bien';
import type { Bien } from '../donnees/biens';
import { FRAICHEUR, lire } from '../donnees/direct';
import { filAriane } from '../donnees/site';
import { type Habillage, habille } from '../habillage';

export const config: object = { unstable_runtimeJS: false }; // page sans React chez le visiteur : HTML et petits scripts de public/js
export const getStaticProps = async () => ({ props: { ...habille('fiche liste trait-fin', ['bien'], 'liste'), liste: (await lire()).liste }, revalidate: FRAICHEUR });

export default function Biens({ liste: LISTE, ...habillage }: Habillage & { liste: Bien[] }) {
  // Tous les biens sur une page, sans filtre. S'il y a des locations, elles forment un second groupe
  const GROUPES = ([['a-vendre', 'À vendre', LISTE.filter(b => !b.loc)], ['a-louer', 'À louer', LISTE.filter(b => b.loc)]] as [string, string, Bien[]][]).filter(g => g[2].length);
  return (
    <Page page="/biens" habillage={habillage} titre="Appartements et maisons à vendre et à louer à Asnières, Cabinet Rimbault"
      description="Tous les biens de notre agence à Asnières-sur-Seine, à vendre et à louer : prix, honoraires, surface et diagnostic énergétique."
      donnees={[filAriane(['Nos biens', '/biens'])]}>
      <main>
        <svg className="fil" aria-hidden="true"><g id="details" /><path className="p" /></svg>
        <section className="titre" id="contenu">
          <h1>Nos biens</h1>
          <p className="compte" id="compte">{GROUPES.map(([id, nom, l]) => { const t = `${l.length} ${l.length > 1 ? 'biens' : 'bien'} ${nom.toLowerCase()}`; return GROUPES.length > 1 ? <a className="lien" href={`#${id}`} key={id}>{t}</a> : t; })}{!GROUPES.length && 'Aucun bien en ligne pour le moment. Décrivez-nous votre recherche, nous vous préviendrons.'}</p>
        </section>
        <div id="tout">
          {GROUPES.map(([id, nom, l]) => <section className="autres tout" id={id} key={id} aria-label={GROUPES.length < 2 ? nom : undefined}>{GROUPES.length > 1 && <h2>{nom}</h2>}{l.map(b => <Carte b={b} key={b.id} />)}</section>)}
        </div>
        <section className="fin" id="recherche">
          <div className="fond" />
          <div className="contact">
            <div>
              <h2>Décrivez votre recherche</h2>
              <p>Dites-nous ce que vous cherchez, à l’achat ou en location. Nous vous prévenons si un bien correspond.</p>
              <p>Vous préférez appeler&nbsp;?<br /><a className="lien" href="tel:+33173645610">01 73 64 56 10</a></p>
            </div>
            <form noValidate><input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" hidden /><input type="hidden" name="projet" value="recherche" /><label className="ch">Votre nom<input name="nom" autoComplete="name" maxLength={80} required /></label><label className="ch">Votre téléphone ou votre e-mail<input name="joindre" required /></label><label className="ch grand">Type de bien, quartier, budget<textarea name="message" rows={4} maxLength={2000} /></label><p className="grand usage">Nous vous répondons sous 48 h ouvrées. Vos informations servent uniquement à traiter votre demande.{' '}<a className="lien" href="/confidentialite">En savoir plus</a></p><div className="grand envoi">
              <button className="btn creme">Envoyer votre recherche</button>
              <p className="etat" id="etat" role="status" />
            </div></form>
          </div>
          <Pied />
        </section>
      </main>
    </Page>
  );
}
