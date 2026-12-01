// Un bien sans photo publiée (ou dont les fichiers ne répondent plus) : un
// état voulu, jamais un aplat muet. La référence en grand, en Newsreader gris
// sur crème, et « Photos à venir ». Distinct de la « place libre » de la
// vitrine (cadre fileté, numéro pâle).
import s from "./base.module.css";

export function SansPhoto({
  reference,
  phrase = "Photos à venir",
  className,
}: {
  reference: string;
  phrase?: string;
  className?: string;
}) {
  return (
    <div className={`${s.sansPhoto} ${className ?? ""}`} data-sans-photo>
      <span className={`${s.sansPhotoRef} ${s.num}`}>{reference}</span>
      <span className={s.rep}>{phrase}</span>
    </div>
  );
}
