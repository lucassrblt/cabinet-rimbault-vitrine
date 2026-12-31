import Head from 'next/head';
import type { ReactNode } from 'react';
import { AGENCE, SITE } from '../donnees/site';
import type { Habillage } from '../habillage';
import { Entete } from './Entete';

type Props = { page: string; titre: string; description?: string; image?: string; donnees?: object[]; horsIndex?: boolean; habillage: Habillage; donneesPage?: string; children: ReactNode };

/** Cadre commun : balises pour Google et le partage, styles écrits dans la page, petits scripts du site. */
export function Page({ page, titre, description, image = '/photos/devanture-ia-noir-et-blanc-large-1800.webp', donnees, horsIndex, habillage, donneesPage, children }: Props) {
  const html = (t: string) => ({ __html: t });
  return (
    <>
      <Head>
        <title>{titre}</title>
        {description && <meta name="description" content={description} />}
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <meta name="theme-color" content="#fcf9f4" />
        {horsIndex ? <meta name="robots" content="noindex" /> : <link rel="canonical" href={SITE + page} />}
        <link rel="icon" href="/maintenance/icone.svg" type="image/svg+xml" />
        <link rel="preload" href="/polices/red-hat-display-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
        <meta property="og:type" content="website" /><meta property="og:locale" content="fr_FR" /><meta property="og:site_name" content="Cabinet Rimbault" />
        <meta property="og:title" content={titre} />{description && <meta property="og:description" content={description} />}
        <meta property="og:url" content={SITE + page} /><meta property="og:image" content={SITE + image} /><meta name="twitter:card" content="summary_large_image" />
        <style dangerouslySetInnerHTML={html(habillage.styles)} />
        <script dangerouslySetInnerHTML={html(habillage.passages)} />
        {donneesPage && <script dangerouslySetInnerHTML={html(donneesPage)} />}
        {habillage.scripts.map(s => <script defer src={s} key={s} />)}
        {!horsIndex && <script type="application/ld+json" dangerouslySetInnerHTML={html(JSON.stringify({ '@context': 'https://schema.org', '@graph': [AGENCE, ...(donnees || [])] }).replace(/</g, '\\u003c'))} />}
      </Head>
      <Entete page={page} />
      {children}
    </>
  );
}
