import type { GetServerSideProps } from 'next';
import { adresse } from '../composants/Photo';
import { LISTE } from '../donnees/biens';
import { SITE } from '../donnees/site';

// Plan du site pour Google. Les annonces d'exemple n'y figurent pas
export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const pages = ['/', '/biens', '/estimer', '/agence'].map(u => `<url><loc>${SITE}${u}</loc></url>`);
  const biens = LISTE.filter(b => !b.exemple).map(b => `<url><loc>${SITE}${b.url}</loc>${b.ph.map(p => `<image:image><image:loc>${SITE}${adresse(p)}</image:loc></image:image>`).join('')}</url>`);
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.end(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${[...pages, ...biens].join('\n')}\n</urlset>\n`);
  return { props: {} };
};
export default function Plan() { return null; }
