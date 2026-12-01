import type { Metadata } from "next";
import { agency } from "@/lib/agency";
import s from "@/variantes/vitrine/base.module.css";
import { Tunnel } from "@/variantes/vitrine/vendre/Tunnel";

// Tunnel d'estimation de la Vitrine, sobre : six questions du socle
// (`useTunnelEstimation`), une par écran. Sans JavaScript, le téléphone.

export const metadata: Metadata = {
  title: "Faire estimer votre bien",
  description:
    "Demandez l’estimation de votre appartement ou de votre maison à Asnières-sur-Seine : six questions, puis nous vous rappelons pour convenir d’une visite.",
};

export default function EstimationVitrine() {
  return (
    <>
      <noscript>
        <p className={s.w} style={{ paddingTop: 24 }}>
          Ce questionnaire a besoin de JavaScript. Vous pouvez aussi nous
          appeler au{" "}
          <a className={`${s.u} ${s.num}`} href={agency.phone.href}>
            {agency.phone.display}
          </a>
          .
        </p>
      </noscript>
      <Tunnel />
    </>
  );
}
