import { largeurs } from '../donnees/largeurs.mjs';
import site from '../donnees/photos.json';

type Taille = { largeurs: number[]; l: number; h: number };
// La taille d'une photo de bien est dans son nom : biens/<page>-<empreinte>-1800x1200
export function taille(nom: string): Taille {
  const [, l, h] = nom.match(/^biens\/.*-(\d+)x(\d+)$/) || [];
  return l ? { largeurs: largeurs(+l), l: +l, h: +h } : (site as Record<string, Taille>)[nom];
}
export const adresse = (nom: string, max = 1800) => `/photos/${nom}-${taille(nom).largeurs.filter(l => l <= max).at(-1)}.webp`;
const jeu = (nom: string) => taille(nom).largeurs.map(l => `/photos/${nom}-${l}.webp ${l}w`).join(', ');

// Largeur affichée : le navigateur choisit la plus petite photo qui suffit (elles sont recadrées, d'où les hauteurs)
const PLACES = {
  pleine: '100vw',
  tete: '(max-width:860px) max(100vw,64vh), max(50vw,105vh)',
  paire: '(max-width:860px) max(100vw,480px), 56vw',
  moitie: '(max-width:860px) 100vw, 47vw',
  grande: '(max-width:860px) max(100vw,66vh), 92vw',
  petite: '(max-width:860px) 45vw, 31vw',
};

/** `vite` : photo visible dès l'arrivée, chargée en priorité. Les autres attendent qu'on s'en approche. */
export function Photo({ nom, petit, alt, place, vite, sizes = PLACES[place] }: { nom: string; petit?: string; alt: string; place: keyof typeof PLACES; vite?: boolean; sizes?: string }) {
  const { l, h } = taille(nom);
  const img = <img src={adresse(nom, 1200)} srcSet={jeu(nom)} sizes={sizes} width={l} height={h} alt={alt} decoding="async" {...(vite ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })} />;
  return petit ? <picture><source media="(max-width:860px)" srcSet={jeu(petit)} sizes="100vw" />{img}</picture> : img;
}
