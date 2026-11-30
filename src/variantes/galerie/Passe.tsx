// Un bien sans photographie en ligne, accroché comme une pièce à part
// entière : un passe-partout crème (comme celui de la devanture), avec au
// centre la première phrase de sa description (`phraseDe`, le texte de l'API,
// jamais réécrit) et en bas « Réf. 09.345 ». Ni grand chiffre, ni cadre vide :
// le mur expose ce que l'agent a écrit du bien. Le format (3:4, 4:3) vient de
// la place, par `className`. Rien n'est inventé : sans texte, la référence
// seule.
import { type PropertyView, referenceLabel } from "@/lib/property/view";
import s from "./base.module.css";
import { phraseDe } from "./phrase";
import p from "./sansphoto.module.css";

export function Passe({
  view,
  className,
}: {
  view: PropertyView;
  className?: string;
}) {
  const phrase = phraseDe(view);
  return (
    <div className={`${p.passe} ${s.fade} ${className ?? ""}`}>
      <div className={p.fenetre}>
        {phrase ? <p className={p.phrase}>{phrase}</p> : null}
        {/* la référence est dans le cartel : ici, pour l'œil seulement */}
        <span className={`${p.ref} ${s.num}`} aria-hidden>
          {referenceLabel(view.reference)}
        </span>
      </div>
    </div>
  );
}
