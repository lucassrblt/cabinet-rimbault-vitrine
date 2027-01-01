import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Lu par getStaticProps, à la fabrication puis chaque fois qu'une page est refaite. Les styles et le script de passage sont écrits dans la page :
// rien ne retarde le premier affichage. Les autres scripts portent leur empreinte et restent un an dans le navigateur.
export type Habillage = { corps: string; bien?: string; styles: string; passages: string; scripts: string[] };
const style = (f: string) => readFileSync(join(process.cwd(), 'src/styles', f), 'utf8');
const script = (f: string) => readFileSync(join(process.cwd(), 'public/js', f), 'utf8');

// Tant que le trait n'a pas démarré, les photos qu'il dévoile restent repliées
const REPLIE = '.amorce [data-cadre],.amorce .trait-fin [data-fil].ph,.amorce [data-fil=droit] .ph,.amorce .tout .ph{clip-path:inset(0 0 100% 0 round 36px)}';
const AMORCE = "matchMedia('(prefers-reduced-motion: reduce)').matches||(document.documentElement.classList.add('amorce'),addEventListener('DOMContentLoaded',()=>requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.remove('amorce')))));\n";

export function habille(corps: string, feuilles: string[], propre?: string): Habillage {
  return {
    corps,
    styles: ['polices', 'base', 'trait', ...feuilles, 'transitions'].map(f => style(`${f}.css`)).join('').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*/g, '') + REPLIE,
    passages: AMORCE + style('transitions.js').replace(/^\s*(\/\/|\/\*).*\n/gm, ''),
    scripts: ['lenis.min', 'base', ...(propre ? [propre] : [])].map(s => `/js/${s}.js?v=${createHash('sha256').update(script(`${s}.js`)).digest('hex').slice(0, 10)}`),
  };
}
