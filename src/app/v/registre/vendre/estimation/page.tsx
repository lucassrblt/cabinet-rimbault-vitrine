import type { Metadata } from "next";
import { agency } from "@/lib/agency";
import s from "@/variantes/registre/base.module.css";
import pg from "@/variantes/registre/pages.module.css";
import { Tunnel } from "@/variantes/registre/Tunnel";

// Estimation : six questions, envoi par `submitEstimation` (socle). Sans
// JavaScript, le téléphone du cabinet.

export const metadata: Metadata = {
  title: "Faire estimer votre bien",
};

export default function EstimationRegistre() {
  return (
    <div className={`${s.w} ${pg.page}`}>
      <div className={pg.tetePage} style={{ borderBottom: 0 }}>
        <h1 className={pg.surtitre}>Faire estimer votre bien</h1>
        <p className={pg.introTunnel}>
          Six questions, deux minutes. Nous vous rappelons pour convenir d’une
          visite : un prix sérieux demande de voir le bien. Sans engagement.
        </p>
      </div>
      <noscript>
        <p>
          Ce formulaire a besoin de JavaScript. Vous pouvez aussi nous appeler
          au{" "}
          <a className={`${s.u} ${s.num}`} href={agency.phone.href}>
            {agency.phone.display}
          </a>
          .
        </p>
      </noscript>
      <Tunnel />
    </div>
  );
}
