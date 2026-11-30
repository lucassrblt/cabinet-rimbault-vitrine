import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cadre } from "@/variantes/registre/Cadre";

// Le Registre : hors indexation tant que le client n'a pas choisi (voir
// src/socle/versions.ts). Les pages ne redéfinissent jamais `robots`.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <Cadre>{children}</Cadre>;
}
