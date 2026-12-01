"use client";

// « Toutes les photos » : la planche contact du bien, dans un panneau. Un
// clic sur une vignette ferme la planche et amène la page à cette photo (en
// fondu : le panneau s'efface, la page est déjà à sa place). Les photos ne
// bougent jamais d'elles-mêmes. Le nombre est celui des photos vraiment
// visibles (`usePhotosBien`) : jamais « (5) » sur une fiche sans photo.
import { useState } from "react";
import b from "../base.module.css";
import { Dialogue } from "../contact/Dialogue";
import { photoId } from "../liens";
import { Photo } from "../Photo";
import { usePhotosBien } from "./Accrochage";
import f from "./fiche.module.css";

export function Planche({ titre }: { titre: string }) {
  const photos = usePhotosBien();
  const [ouvert, setOuvert] = useState(false);
  if (photos.length < 2) return null;

  const aller = (n: number) => {
    setOuvert(false);
    requestAnimationFrame(() => {
      document
        .getElementById(photoId(n))
        ?.scrollIntoView({ block: "center", behavior: "auto" });
    });
  };

  return (
    <>
      <button
        type="button"
        className={`${b.u} ${f.planchePlus}`}
        onClick={() => setOuvert(true)}
      >
        Toutes les photos ({photos.length})
      </button>
      <Dialogue
        ouvert={ouvert}
        fermer={() => setOuvert(false)}
        titre={titre}
        surtitre={`${photos.length} photos`}
        large
      >
        <ul className={f.planche}>
          {photos.map((p, n) => (
            <li key={p.src}>
              <button
                type="button"
                className={f.vignette}
                onClick={() => aller(n)}
              >
                <Photo
                  sources={[p]}
                  sizes="(min-width: 900px) 30vw, 50vw"
                  className={f.vignettePhoto}
                />
                <span className={b.num}>
                  {n + 1} / {photos.length}
                  <span className={b.sr}>, voir cette photo</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Dialogue>
    </>
  );
}
