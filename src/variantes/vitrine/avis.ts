import "server-only";
// L'avis Google cité par la Vitrine (accueil et cabinet). Un avis n'est
// jamais coupé ni réécrit : on retient l'avis 5 sur 5 le plus court qui se
// lit en entier en 200 caractères au plus (60 au moins, pour dire
// quelque chose) ; à défaut, un avis 5 sur 5 entier
// (le titre éventuel de l'auteur retiré, comme dans la Galerie). Sans fiche
// Google lisible, la note et le nombre d'`agency.ts`, sans citation.
import { reviewExcerpt, typesetQuote } from "@/components/agency/reviewExcerpt";
import { agency } from "@/lib/agency";
import { type GoogleReview, getGoogleReviews } from "@/lib/reviews/google";

const COURT = 200;

export type AvisVitrine = {
  note: string;
  nombre: number;
  avis: (GoogleReview & { citation: string }) | null;
};

export async function avisVitrine(): Promise<AvisVitrine> {
  const r = await getGoogleReviews();
  const entiers = (r?.reviews ?? [])
    .filter((x) => x.rating === 5 && x.text.trim())
    .map((x) => ({ x, ex: reviewExcerpt(x.text) }))
    // `quality` 0 ou 1 sans « […] » : l'avis entier (titre retiré au plus).
    .filter(({ ex }) => ex.quality < 2 && !ex.text.endsWith("[…]"));
  const courts = entiers
    .filter(({ ex }) => ex.text.length >= 60 && ex.text.length <= COURT)
    .sort((a, b) => a.ex.text.length - b.ex.text.length);
  const choix = courts[0] ?? entiers[0] ?? null;
  return {
    note: r ? r.rating.toFixed(1).replace(".", ",") : agency.google.rating,
    nombre: r?.totalCount ?? agency.google.count,
    avis: choix ? { ...choix.x, citation: typesetQuote(choix.ex.text) } : null,
  };
}
