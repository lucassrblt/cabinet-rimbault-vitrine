import type { Metadata } from "next";
import type { ReactNode } from "react";

// Site « registre » en préparation : hors indexation tant que le client n'a pas
// choisi (voir src/socle/versions.ts).
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
