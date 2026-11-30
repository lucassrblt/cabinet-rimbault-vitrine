import type { Metadata } from "next";
import { PageRegistre } from "@/variantes/registre/PageRegistre";

export const metadata: Metadata = {
  title: "Les biens à vendre et à louer",
};

export default function Page() {
  return <PageRegistre accueil={false} />;
}
