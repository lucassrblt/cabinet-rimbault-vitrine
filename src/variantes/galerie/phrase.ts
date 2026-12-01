// Phrase serif d'un bien : la première phrase de sa description, telle que
// l'API la donne (paragraphes de `descriptionParagraphs`), jamais réécrite.
// Le premier paragraphe est le plus souvent le quartier et ses repères
// (« Quartier des Impressionnistes. Comète / Frères Chausson. Proche métro
// « Gabriel Péri », commerces, écoles et parc. ») : il est gardé entier s'il
// est court, sinon coupé à la dernière phrase qui tient. `null` sans texte.
import type { PropertyView } from "@/lib/property/view";

const MAX = 150;

export function phraseDe(view: PropertyView): string | null {
  const premier = view.paragraphs[0]?.trim();
  if (!premier) return null;
  if (premier.length <= MAX) return premier;
  const phrases = premier.match(/[^.!?…]+[.!?…]+(\s|$)/g) ?? [];
  let out = "";
  for (const p of phrases) {
    if ((out + p).trim().length > MAX) break;
    out += p;
  }
  return out.trim() || null;
}
