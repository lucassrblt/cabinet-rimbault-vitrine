// Le pied de page, le même partout
export const Pied = () => (
  <footer className="pied">
    <p><b>Cabinet Rimbault</b><br /><a className="lien" href="https://www.google.com/maps/search/?api=1&amp;query=117+boulevard+Voltaire+92600+Asnieres-sur-Seine" target="_blank" rel="noopener">117 boulevard Voltaire<br />92600 Asnières-sur-Seine</a></p>
    <p><b>Nous joindre</b><br /><a className="lien" href="tel:+33173645610">01 73 64 56 10</a><br />Le lundi, sur rendez-vous<br />Du mardi au vendredi, de 9 h à 19 h<br />Le samedi, de 9 h à 18 h</p>
    <nav aria-label="Pages du site"><b>Le site</b><a href="/">Accueil</a><a href="/biens">Nos biens</a><a href="/estimer">Faire estimer</a><a href="/agence">Notre agence</a><a href="/agence#honoraires">Nos honoraires</a></nav>
    <nav aria-label="Informations légales"><b>Informations légales</b><a href="/mentions-legales">Mentions légales</a><a href="/confidentialite">Confidentialité</a><span>Carte professionnelle CPI 9201 2018 000 024 838, CCI Paris Île-de-France</span></nav>
  </footer>
);
