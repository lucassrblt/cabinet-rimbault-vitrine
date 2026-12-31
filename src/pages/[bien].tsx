import type { CSSProperties, ReactNode } from 'react';
import { Classe, legende, Pastilles, Taille, Titre } from '../composants/Bien';
import { Page } from '../composants/Page';
import { adresse, Photo, taille } from '../composants/Photo';
import { Pied } from '../composants/Pied';
import { type Bien, euros, nombre } from '../donnees/biens';
import { FRAICHEUR, lire } from '../donnees/direct';
import { AGENCE, filAriane, SITE } from '../donnees/site';
import { type Habillage, habille } from '../habillage';
import { adressePossible } from '../../scripts/traduire.mjs';

export const config: object = { unstable_runtimeJS: false }; // page sans React chez le visiteur : HTML et petits scripts de public/js
// Un bien ajouté depuis la fabrication a sa page à la première visite ; un bien retiré répond 404
export const getStaticPaths = async () => ({ paths: (await lire()).liste.map(b => ({ params: { bien: b.id } })), fallback: 'blocking' });
export async function getStaticProps({ params: { bien } }: { params: { bien: string } }) {
  if (!adressePossible(bien)) return { notFound: true, revalidate: 3600 }; // cette page 404 montre deux biens : elle ne doit pas vieillir
  const { liste } = await lire();
  return liste.some(b => b.id === bien) ? { props: { ...habille('fiche trait-fin', ['bien'], 'bien'), bien, liste }, revalidate: FRAICHEUR } : { notFound: true, revalidate: FRAICHEUR };
}

const Liste = ({ l }: { l: [string, string][] }) => <dl>{l.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>;
const Echelle = ({ note, couleurs, clair }: { note: string; couleurs: string[]; clair: string }) => (
  <div className="dpe" role="img" aria-label={`Classe ${note}`}>{[...'ABCDEFG'].map((k, i) => <span key={k} style={{ '--c': couleurs[i] } as CSSProperties} className={`${k === note ? 'ici ' : ''}${clair.includes(k) ? 'clair' : ''}`}>{k}</span>)}</div>
);

const Vue = ({ b, i, children, sizes }: { b: Bien; i: number; children?: ReactNode; sizes?: string }) => <button type="button" data-vue={i} aria-label={`Agrandir la photo ${i + 1} sur ${b.ph.length}${b.vues[i] ? ` : ${b.vues[i]}` : ''}`}><Photo nom={b.ph[i]} alt={legende(b, i)} place={i ? 'petite' : 'grande'} vite={!i} sizes={sizes} />{children}</button>;
// Au-delà de quatre photos : une bande à faire défiler, toutes à la même hauteur (celle de .bande dans bien.css). Une photo très allongée est un peu recadrée
const Bande = ({ b }: { b: Bien }) => (
  <div className="suite">
    <ul className="bande" role="list" aria-label="Les autres photos du bien">{b.ph.slice(1).map((p, k) => { const { l, h } = taille(p), r = Math.min(1.5, Math.max(.75, l / h)), zoom = Math.max(1, l / h / r), vw = (v: number) => `${Math.ceil(v * r * zoom)}vw`; return <li key={p} style={{ aspectRatio: r.toFixed(3) }}><Vue b={b} i={k + 1} sizes={`(max-width:860px) ${vw(48)}, ${vw(23)}`} /></li>; })}</ul>
    <div className="defile" hidden><p role="status" /><button type="button" className="btn trait" data-sens="-1">Précédentes</button><button type="button" className="btn trait" data-sens="1">Suivantes</button></div>
  </div>
);

// Ce que Google lit sur l'annonce
function annonce(b: Bien, description: string) {
  const logement = ['Appartement', 'Studio', 'Loft', 'Maison', 'Villa'].includes(b.type), url = SITE + b.url;
  const lieu = { '@type': !logement ? 'Place' : ['Maison', 'Villa'].includes(b.type) ? 'House' : 'Apartment', name: b.titre, address: { '@type': 'PostalAddress', postalCode: '92600', addressLocality: 'Asnières-sur-Seine', addressCountry: 'FR' }, ...(logement && { floorSize: { '@type': 'QuantitativeValue', value: b.m, unitCode: 'MTK' }, ...(b.n && { numberOfRooms: b.n }) }) };
  return { '@type': 'RealEstateListing', '@id': url, url, name: b.nom, description, image: b.ph.map(p => SITE + adresse(p, 1200)), mainEntity: lieu, offers: { '@type': 'Offer', price: b.p, priceCurrency: 'EUR', businessFunction: `http://purl.org/goodrelations/v1#${b.loc ? 'LeaseOut' : 'Sell'}`, seller: { '@id': AGENCE['@id'] }, itemOffered: lieu } };
}

export default function Fiche({ bien, liste: LISTE, ...habillage }: Habillage & { bien: string; liste: Bien[] }) {
  const B = LISTE.find(b => b.id === bien) as Bien, [en, kw, ge, co, min, max] = B.e, vente = B.loc ? 'à louer' : 'à vendre';
  // À voir aussi : les deux biens au prix le plus proche
  const proches = LISTE.filter(b => b !== B && !b.loc === !B.loc && b.type !== 'Boutique').sort((a, b) => Math.abs(a.p - B.p) - Math.abs(b.p - B.p)).slice(0, 2);
  const description = `${B.d}, ${vente} à Asnières-sur-Seine${B.ou && `, ${B.ou}`} : ${B.prix}. ${B.court}`;
  const pourScript = { ph: B.ph.map(p => adresse(p)), vues: B.ph.map((_, i) => legende(B, i)), s: B.s };
  return (
    <Page page={B.url} habillage={habillage} titre={`${B.type === 'Appartement' ? 'Appartement ' : ''}${B.titre} ${vente} à Asnières${B.q && `, ${B.q}`}`} description={description} image={adresse(B.ph[0], 1200)}
      donnees={[annonce(B, description), filAriane(['Nos biens', '/biens'], [B.titre, B.url])]}
      donneesPage={`const B=${JSON.stringify(pourScript).replace(/</g, '\\u003c')},FICHES_EN_LIGNE=${JSON.stringify(LISTE.map(b => b.id))};`}>
      <main>
        <svg className="fil" aria-hidden="true"><g id="details" /><path className="p" /></svg>
        <div id="contenu">
          <section className="haut-bien"><a className="lien retour" href="/biens">Tous nos biens</a><div><Pastilles b={B} /><h1><Titre b={B} /></h1><Taille b={B} /><p className="d">{`${B.q ? `${B.q}, à` : 'À'} Asnières.${B.m % 1 ? ` Surface exacte : ${nombre(B.m)}\u00a0m²` : ''}`}</p><ul className="atouts">{B.f.map(t => <li key={t}>{t}</li>)}{en && <li>{`DPE ${en}`}</li>}</ul></div><div><strong>{B.prix}</strong><p className="hon">{B.hon}</p><div className="actions"><a className="btn" href="#visite">Demander une visite</a></div></div></section>
          {/* Toutes les photos dans la page : une grille jusqu'à quatre, une bande au-delà */}
          <section className="vues" style={{ '--v': B.ph.length > 4 ? 1 : Math.max(1, B.ph.length - 1) } as CSSProperties} {...(B.ph.length === 2 ? { 'data-deux': '' } : {})}>
            {B.ph.slice(0, B.ph.length > 4 ? 1 : 4).map((p, i) => <div className="ph" key={p} {...(i ? {} : { 'data-cadre': '' })}><Vue b={B} i={i}>{!i && <span className="nb">{B.ph.length > 1 ? `Voir les ${B.ph.length} photos` : 'Agrandir la photo'}</span>}</Vue></div>)}
            {B.ph.length > 4 && <Bande b={B} />}
          </section>
          <section className="resume"><p className={B.t.length > 260 ? 'long' : undefined}>{B.t}</p>{B.lieu && <p className="lieu">{B.lieu}</p>}</section>
          {B.s.length > 0 && <section className="pieces"><h2>Les pièces, à l’échelle</h2><p>{`Chaque carré représente la surface réelle d’une pièce. Ce n’est pas un plan.${B.reste ? ` Le reste, soit ${nombre(B.m - B.s.reduce((t, p) => t + p[1], 0), 2)} m², comprend ${B.reste}.` : ''}`}</p><div className="echelle" /><ul className="lu">{B.s.map(([n, v], i) => <li key={i}>{`${n}, ${nombre(v)} m²`}</li>)}</ul></section>}
          <section className="faits"><h2>En détail</h2><div>
            <div><h3>{B.type === 'Boutique' ? 'Le local' : 'Le logement'}</h3><Liste l={B.l} /></div>
            <div><h3>{B.loc ? 'La location' : B.type === 'Boutique' ? 'Le bail et la copropriété' : B.type === 'Maison' ? 'La construction' : 'La copropriété'}</h3><Liste l={B.c} /></div>
            <div><h3>L’énergie</h3>{en && ge ? <><Echelle note={en} couleurs={['#00a06d', '#52b153', '#a5cc74', '#f4e70f', '#f0b50f', '#eb8235', '#d7221f']} clair="G" />{kw != null && <p>Consommation : <b>{`${kw} kWh/m² par an`}</b></p>}<Echelle note={ge} couleurs={['#a4dbf8', '#8cb4d3', '#7792b1', '#8a86a8', '#75698d', '#7d5f82', '#a07a97']} clair="EF" />{co != null && <p>Émissions : <b>{`${co} kg CO₂/m² par an`}</b></p>}</> : <p>Diagnostic à compléter.</p>}{en > 'E' && <p className="alerte">{`Logement à consommation énergétique excessive : classe ${en}.`}</p>}{B.note && <p className="petit">{B.note}</p>}</div>
            <div><h3>{min ? 'Ce que cela représente' : 'Les risques'}</h3>{min && max && <p className="petit" style={{ fontSize: 19 }}>Montant estimé des dépenses annuelles d’énergie pour un usage standard : entre <b>{euros(min)}</b> et <b>{euros(max)}</b>{`. Année de référence des prix de l’énergie : ${B.an || 'à compléter'}.`}</p>}<p className="petit">Les informations sur les risques auxquels ce bien est exposé sont disponibles sur le site Géorisques : <a className="lien" href="https://www.georisques.gouv.fr" target="_blank" rel="noopener">georisques.gouv.fr</a>.</p></div>
          </div></section>
          <section className={`autres${proches.length < 2 ? ' seul' : ''}`}><h2>À voir aussi</h2><div>{proches.map(b => <article key={b.id}><a href={b.url}><div className="ph"><Photo nom={b.ph[0]} alt={legende(b)} place="moitie" /></div><div><Pastilles b={b} /><h3><Titre b={b} /></h3><Taille b={b} /><strong>{b.prix}</strong><p className="hon">{b.hon}</p><p className="pres">{b.pres}</p><Classe b={b} /><span className="voir">Voir le bien</span></div></a></article>)}</div></section>
        </div>
        <section className="fin" id="visite">
          <div className="fond" />
          <div className="contact">
            <div>
              <h2>Visiter ce bien</h2>
              <p id="rappel">{`${B.nom}, ${B.prix}`}</p>
              <p>Vous préférez appeler&nbsp;?<br /><a className="lien" href="tel:+33173645610">01 73 64 56 10</a></p>
            </div>
            <form noValidate><input type="hidden" name="bien" value={B.ref} /><input type="hidden" name="projet" value={B.loc ? 'louer' : 'visiter'} /><input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" hidden /><label className="ch">Votre nom<input name="nom" autoComplete="name" maxLength={80} required /></label><label className="ch">Votre téléphone ou votre e-mail<input name="joindre" required /></label><label className="ch grand">Vos disponibilités, vos questions<textarea name="message" rows={4} maxLength={2000} /></label><p className="grand usage">Nous vous répondons sous 48 h ouvrées. Vos informations servent uniquement à traiter votre demande.{' '}<a className="lien" href="/confidentialite">En savoir plus</a></p><div className="grand envoi">
              <button className="btn creme">Demander une visite</button>
              <p className="etat" id="etat" role="status" />
            </div></form>
          </div>
          <Pied />
        </section>
      </main>
      <div className="barre"><strong>{B.loc ? `${euros(B.p)} /mois` : B.prix}</strong><a className="btn" href="#visite">Demander une visite</a></div>
      <dialog aria-label="Photos du bien"><img alt="" /><div><button type="button" data-pas="-1">Précédente</button><span role="status" /><button type="button" data-pas="1">Suivante</button><button type="button" className="ferme">Fermer</button></div></dialog>
    </Page>
  );
}
