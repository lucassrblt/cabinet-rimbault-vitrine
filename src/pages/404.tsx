import { Page } from '../composants/Page';
import { Pied } from '../composants/Pied';
import { Carte } from '../composants/Bien';
import type { Bien } from '../donnees/biens';
import { FRAICHEUR, lire } from '../donnees/direct';
import { type Habillage, habille } from '../habillage';

export const config: object = { unstable_runtimeJS: false }; // page sans React chez le visiteur : HTML et petits scripts de public/js
export const getStaticProps = async () => ({ props: { ...habille('fiche introuvable', ['bien', 'annexe'], 'entete'), liste: (await lire()).liste.slice(0, 2) }, revalidate: FRAICHEUR });

export default function Introuvable({ liste, ...habillage }: Habillage & { liste: Bien[] }) {
  return (
    <Page page="/404" habillage={habillage} titre="Page introuvable, Cabinet Rimbault" horsIndex>
      <main>
        <section className="perdue" id="contenu">
          <h1>Cette page n’existe pas</h1>
          <p>Son adresse a peut-être changé, ou l’annonce n’est plus en ligne.</p>
          <div className="actions"><a className="btn" href="/biens">Voir nos biens</a><a className="btn trait" href="/">Aller à l’accueil</a></div>
          <p className="tel-perdu">Vous cherchez un bien précis&nbsp;? Appelez-nous au{' '}<a className="lien" href="tel:+33173645610">01 73 64 56 10</a>.</p>
        </section>
        <section className="autres">
          <h2>Nos biens en ce moment</h2>
          <div id="proposes">{liste.map(b => <Carte b={b} key={b.id} />)}</div>
        </section>
        <section className="bas"><Pied /></section>
      </main>
    </Page>
  );
}
