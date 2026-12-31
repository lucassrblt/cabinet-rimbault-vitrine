const LIENS = [['/', 'Accueil'], ['/biens', 'Nos biens'], ['/estimer', 'Faire estimer'], ['/agence', 'Notre agence']];

export const Entete = ({ page }: { page: string }) => (
  <>
    <a className="saut" href="#contenu">Aller au contenu</a>
    <header><b>{page === '/' ? 'Cabinet Rimbault' : <a href="/">Cabinet Rimbault</a>}</b><nav className="menu" id="menu">{LIENS.map(([u, t]) => <a href={u} key={u} aria-current={u === page ? 'page' : undefined}>{t}</a>)}<a className="seul-mobile" href={['/', '/agence'].includes(page) ? '#contact' : '/#contact'}>Nous écrire</a><p className="infos-menu">117 boulevard Voltaire, 92600 Asnières-sur-Seine<br />Le lundi, sur rendez-vous<br />Du mardi au vendredi, de 9 h à 19 h<br />Le samedi, de 9 h à 18 h</p></nav><a className="btn tel" href="tel:+33173645610" aria-label="Appeler le 01 73 64 56 10"><span className="large">01 73 64 56 10</span><span className="court">Appeler</span></a><button className="ouvre" type="button" aria-expanded="false" aria-controls="menu">Menu</button></header>
  </>
);
