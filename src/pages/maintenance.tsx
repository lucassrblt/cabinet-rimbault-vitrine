import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Head from 'next/head';
import { ICONES } from '../composants/icones';

// La page « Site en cours de développement », servie par src/proxy.ts à la place de toute adresse tant que le mur est fermé.
// Ses fichiers sont dans public/maintenance, les seuls que le mur laisse passer avec l'icône du site.
export const config: object = { unstable_runtimeJS: false };
export const getStaticProps = () => ({ props: { styles: readFileSync(join(process.cwd(), 'src/styles/maintenance.css'), 'utf8') } });

export default function Maintenance({ styles }: { styles: string }) {
  return (
    <>
      <Head>
        <title>Site en cours de développement | Cabinet Rimbault</title>
        <meta name="viewport" content="width=device-width,initial-scale=1" /><meta name="robots" content="noindex, nofollow" /><meta name="theme-color" content="#FAF7F2" />
        <meta name="description" content="Vente et location d’appartements et de maisons à Asnières-sur-Seine. Un cabinet indépendant au 117 boulevard Voltaire, depuis 2009. Estimation sur rendez-vous." />
        {ICONES}
        <link rel="preload" href="/maintenance/host-grotesk.woff2" as="font" type="font/woff2" crossOrigin="" /><link rel="preload" href="/maintenance/newsreader.woff2" as="font" type="font/woff2" crossOrigin="" />
        <style dangerouslySetInnerHTML={{ __html: styles }} />
      </Head>
      <header><b>Cabinet Rimbault</b><a href="tel:+33173645610">01 73 64 56 10</a></header>
      <main>
        <div className="texte"><h1>Site en cours de développement</h1><p>Nous travaillons actuellement sur notre nouveau site web. Il sera bientôt disponible avec de nombreuses améliorations.</p><p className="bientot">Revenez bientôt.</p>
          <div className="cartel"><h2>Passez nous voir</h2><address>117 boulevard Voltaire<br />92600 Asnières-sur-Seine</address><a href="tel:+33173645610">01 73 64 56 10</a></div></div>
        <div className="photo"><img src="/maintenance/devanture.jpg" width={600} height={800} alt="La devanture grenat du cabinet, 117 boulevard Voltaire" /></div>
      </main>
    </>
  );
}
