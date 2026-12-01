"use client";

// Les photos de la fiche, accrochées l'une sous l'autre, en grand (la
// première remplit le premier écran, sans recadrage), chacune à ses
// proportions, une légende « 2 / 5 » dessous. Les photos arrivent déjà
// vérifiées par le serveur (`photosVerifiees`) ; si l'une ne charge pas dans
// le navigateur, elle quitte la suite et le compteur se refait sur les
// photos vraiment là (la planche aussi : même contexte). Sans aucune photo,
// la fiche s'ouvre sur l'état « Photos à venir : demandez la visite ».
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import b from "../base.module.css";
import { photoId } from "../liens";
import { Photo, type Source } from "../Photo";
import { SansPhoto } from "../SansPhoto";
import f from "./fiche.module.css";

type Ctx = { photos: Source[]; perdre: (src: string) => void };

const PhotosCtx = createContext<Ctx>({ photos: [], perdre: () => {} });

export function PhotosBien({
  photos,
  children,
}: {
  photos: readonly Source[];
  children: ReactNode;
}) {
  const [perdues, setPerdues] = useState<ReadonlySet<string>>(new Set());
  const perdre = useCallback((src: string) => {
    setPerdues((avant) => {
      if (avant.has(src)) return avant;
      const apres = new Set(avant);
      apres.add(src);
      return apres;
    });
  }, []);
  const valeur = useMemo(
    () => ({ photos: photos.filter((p) => !perdues.has(p.src)), perdre }),
    [photos, perdues, perdre],
  );
  return <PhotosCtx.Provider value={valeur}>{children}</PhotosCtx.Provider>;
}

/** Les photos réellement visibles du bien. */
export function usePhotosBien(): Source[] {
  return useContext(PhotosCtx).photos;
}

export function Accrochage({ reference }: { reference: string }) {
  const { photos, perdre } = useContext(PhotosCtx);
  const n = photos.length;
  if (!n) {
    return (
      <div className={f.sansCadre}>
        <SansPhoto
          reference={reference}
          phrase="Photos à venir : demandez la visite"
          className={f.sansPhoto}
        />
      </div>
    );
  }
  return (
    <>
      {photos.map((p, k) => (
        <figure
          key={p.src}
          id={photoId(k)}
          className={`${f.photoEcran} ${k === 0 ? f.photoUne : ""}`}
        >
          <Photo
            sources={[p]}
            sizes="(min-width: 760px) 67vw, 100vw"
            forme="naturelle"
            className={f.naturelle}
            eager={k === 0}
            onEchec={() => perdre(p.src)}
          />
          {n > 1 ? (
            <figcaption className={`${b.rep} ${f.legende}`}>
              {k + 1} / {n}
            </figcaption>
          ) : null}
        </figure>
      ))}
    </>
  );
}
