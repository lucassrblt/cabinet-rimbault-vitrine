// Polices de la marque, communes aux trois sites (maquette v4), posées sur
// <html> par le layout racine. Les piles de repli sont dans `marque.css`.
// Host Grotesk : texte, cartels, interface (11,5 à 13 px).
// Newsreader 300 : la voix du cabinet (phrase d'accueil, prix, texte de salle).
// next/font/google auto-héberge les fichiers : aucun appel à Google au runtime.
import { Host_Grotesk, Newsreader } from "next/font/google";

export const hostGrotesk = Host_Grotesk({
  weight: ["400", "500"],
  subsets: ["latin"],
  display: "swap",
  fallback: ["Helvetica Neue", "Helvetica", "Arial", "sans-serif"],
  variable: "--police-sans",
});

export const newsreader = Newsreader({
  weight: ["300"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
  fallback: ["Iowan Old Style", "Palatino Linotype", "Georgia", "serif"],
  variable: "--police-serif",
});

export const polices = `${hostGrotesk.variable} ${newsreader.variable}`;
