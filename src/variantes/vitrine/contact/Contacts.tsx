"use client";

// Les deux panneaux de contact acheteur de la Vitrine, ouverts depuis
// n'importe quelle page : « Demander une visite » (d'un bien précis) et
// « Prévenez-moi du prochain bien ». Les déclencheurs sont de vrais liens vers
// /contact (`?ref=`, `?alerte=1`) : sans JavaScript, ou ouverts dans un autre
// onglet, ils mènent au formulaire de contact, qui cite le bien.
import Link from "next/link";
import {
  createContext,
  type MouseEvent,
  type ReactNode,
  useContext,
  useState,
} from "react";
import b from "../base.module.css";
import { ALERTE_HREF, type BienVitrine, visiteHref } from "../liens";
import { FormAlerte } from "./Alerte";
import { Dialogue } from "./Dialogue";
import { FormVisite } from "./Visite";

type Ouvert = { kind: "visite"; bien: BienVitrine } | { kind: "alerte" } | null;

const Ctx = createContext<{
  visite: (bien: BienVitrine) => void;
  alerte: () => void;
} | null>(null);

export function Contacts({ children }: { children: ReactNode }) {
  const [ouvert, setOuvert] = useState<Ouvert>(null);
  const [bien, setBien] = useState<BienVitrine | null>(null);
  const fermer = () => setOuvert(null);

  return (
    <Ctx.Provider
      value={{
        visite: (b) => {
          setBien(b);
          setOuvert({ kind: "visite", bien: b });
        },
        alerte: () => setOuvert({ kind: "alerte" }),
      }}
    >
      {children}
      <Dialogue
        ouvert={ouvert?.kind === "visite"}
        fermer={fermer}
        surtitre={bien?.refLabel}
        titre="Demander une visite"
      >
        {bien ? (
          <FormVisite key={bien.reference} bien={bien} fermer={fermer} />
        ) : null}
      </Dialogue>
      <Dialogue
        ouvert={ouvert?.kind === "alerte"}
        fermer={fermer}
        titre="Prévenez-moi du prochain bien"
      >
        <FormAlerte fermer={fermer} />
      </Dialogue>
    </Ctx.Provider>
  );
}

/** Clic simple : le panneau ; clic molette, Ctrl ou Cmd : le lien. */
function simple(e: MouseEvent) {
  return !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0);
}

export function BoutonVisite({
  bien,
  className,
  children,
}: {
  bien: BienVitrine;
  className?: string;
  children?: ReactNode;
}) {
  const ctx = useContext(Ctx);
  return (
    <Link
      href={visiteHref(bien.reference)}
      className={className}
      onClick={(e) => {
        if (!ctx || !simple(e)) return;
        e.preventDefault();
        ctx.visite(bien);
      }}
    >
      {children ?? (
        <>
          Demander une visite
          <span className={b.sr}>, {bien.refLabel}</span>
        </>
      )}
    </Link>
  );
}

export function BoutonAlerte({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ctx = useContext(Ctx);
  return (
    <Link
      href={ALERTE_HREF}
      className={className}
      onClick={(e) => {
        if (!ctx || !simple(e)) return;
        e.preventDefault();
        ctx.alerte();
      }}
    >
      {children}
    </Link>
  );
}
