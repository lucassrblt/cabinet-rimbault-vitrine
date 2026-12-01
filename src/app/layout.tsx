import type { Metadata, Viewport } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { realEstateAgentJsonLd } from "@/lib/seo/jsonld";
import { baseMetadata } from "@/lib/seo/metadata";
import { polices } from "@/socle/polices";
import { SelecteurVersion } from "@/socle/SelecteurVersion";
import "./globals.css";
import "@/socle/marque.css";

// Layout racine. L'en-tête et le pied de la Galerie sont posés par le layout
// du groupe (galerie) et par la 404 racine (`not-found.tsx`).

export const metadata: Metadata = baseMetadata();

export const viewport: Viewport = {
  themeColor: "#FAF7F2",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={polices} data-scroll-behavior="smooth">
      <body>
        {children}
        {process.env.NEXT_PUBLIC_SELECTEUR_VERSIONS === "on" ? (
          <SelecteurVersion />
        ) : null}
        <JsonLd data={realEstateAgentJsonLd()} />
      </body>
    </html>
  );
}
