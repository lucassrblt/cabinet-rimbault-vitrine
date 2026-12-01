import type { Metadata } from "next";
import { PageRegistre } from "@/variantes/registre/PageRegistre";

// Accueil du Registre : le registre complet des biens d'abord, puis le
// cabinet en un bloc et la vente en une ligne.
export const metadata: Metadata = {
  title: { absolute: "Le Registre, Cabinet Rimbault, Asnières-sur-Seine" },
};

export default function Page() {
  return <PageRegistre accueil />;
}
