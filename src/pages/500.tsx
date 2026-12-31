import { Page } from '../composants/Page';
import { Pied } from '../composants/Pied';
import { type Habillage, habille } from '../habillage';

export const config: object = { unstable_runtimeJS: false }; // page sans React chez le visiteur : HTML et petits scripts de public/js
export const getStaticProps = () => ({ props: habille('fiche introuvable', ['bien', 'annexe'], 'entete') });

// Seul cas prévu : une page jamais ouverte, demandée pendant que l'API de l'agence est en panne
export default function Panne(habillage: Habillage) {
  return (
    <Page page="/500" habillage={habillage} titre="Page momentanément indisponible, Cabinet Rimbault" horsIndex>
      <main>
        <section className="perdue" id="contenu">
          <h1>Cette page est momentanément indisponible</h1>
          <p>Réessayez dans quelques minutes, ou appelez-nous.</p>
          <div className="actions"><a className="btn" href="/biens">Voir nos biens</a><a className="btn trait" href="/">Aller à l’accueil</a></div>
          <p className="tel-perdu">Notre agence vous répond au{' '}<a className="lien" href="tel:+33173645610">01 73 64 56 10</a>.</p>
        </section>
        <section className="bas"><Pied /></section>
      </main>
    </Page>
  );
}
