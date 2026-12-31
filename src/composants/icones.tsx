// L'icône du site : le logo de l'en-tête, « Cabinet Rimbault » (Red Hat Display, graisse 800, resserrement -0,03 em), grenat sur blanc cassé, en tracés.
// Une icône modifiée doit changer de version ici : les navigateurs gardent longtemps l'ancienne.
const V = '?v=2';
export const ICONES = (
  <>
    <link rel="icon" href={`/favicon.ico${V}`} sizes="32x32" />
    <link rel="icon" href={`/icon.svg${V}`} type="image/svg+xml" />
    <link rel="apple-touch-icon" href={`/apple-touch-icon.png${V}`} />
  </>
);
