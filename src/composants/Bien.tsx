import type { Bien } from '../donnees/biens';
import { Photo } from './Photo';

export const Pastilles = ({ b }: { b: Bien }) => <>{b.loc && <span className="exclu">À louer</span>}{b.x && <span className="exclu">Exclusivité</span>}{b.offre && <span className="exclu">{b.offre}</span>}</>;
// Le nom saisi dans l'admin, sinon un titre composé (scripts/traduire.mjs), puis la taille. Un mot composé ne se coupe pas en fin de ligne
export const Titre = ({ b }: { b: Bien }) => <>{(b.surnom || b.accroche).split(/([^\s’]+-[^\s]+)/).map((m, i) => i % 2 ? <span className="uni" key={i}>{m}</span> : m)}</>;
export const Taille = ({ b }: { b: Bien }) => <p className="taille">{b.surnom ? b.titre : `${Math.round(b.m)}\u00a0m²`}</p>;
// Le DPE reste aux couleurs de la page ; les échelles officielles sont sur la fiche
export const Classe = ({ b }: { b: Bien }) => !b.e[0] ? null : <p className="classe"><b>{`DPE ${b.e[0]}`}</b>{b.e[0] > 'E' && 'Logement à consommation énergétique excessive'}</p>;
export const legende = (b: Bien, i = 0) => b.vues[i] ? `${b.vues[i]}, ${b.titre} à Asnières-sur-Seine` : `${b.titre} à Asnières-sur-Seine, photo ${i + 1}`;

export const Carte = ({ b }: { b: Bien }) => (
  <article><a href={b.url}><div className="ph"><Photo nom={b.ph[0]} alt={legende(b)} place="moitie" /></div><Pastilles b={b} /><h3><Titre b={b} /></h3><Taille b={b} /><strong>{b.prix}</strong><p className="hon">{b.hon}</p><p className="pres">{b.pres}</p><p className="desc">{b.court}</p><Classe b={b} /><span className="voir">Voir le bien</span></a></article>
);
