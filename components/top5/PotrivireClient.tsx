"use client";

// Învelișul client pentru ecranul 4 (/potrivire):
// - implicit afișează rezultatul real calculat pe server pentru Ecou Fest (brand-03);
// - dacă omul vine din ecranul 3 (/amprenta), citește amprenta corectată din sessionStorage și o trimite la POST /api/match.

import { useEffect, useState } from "react";
import { citesteAmprenta } from "@/lib/amprenta/sesiune";
import type { AmprentaBrand, RezultatPotrivire } from "@/lib/types";
import { EcranTop5 } from "./EcranTop5";

export interface PotrivireClientProps {
  brandInitial: AmprentaBrand;
  rezultatInitial: RezultatPotrivire;
}

export function PotrivireClient({ brandInitial, rezultatInitial }: PotrivireClientProps) {
  const [brand, setBrand] = useState<AmprentaBrand>(brandInitial);
  const [rezultat, setRezultat] = useState<RezultatPotrivire>(rezultatInitial);
  const [eroare, setEroare] = useState<string | null>(null);

  useEffect(() => {
    const salvata = citesteAmprenta();
    if (!salvata) return;

    let anulat = false;
    (async () => {
      try {
        const r = await fetch("/api/match", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amprenta: salvata }),
        });
        if (!r.ok) {
          const corp = (await r.json().catch(() => null)) as { eroare?: string } | null;
          throw new Error(corp?.eroare ?? "Nu am putut calcula potrivirea.");
        }
        const rez = (await r.json()) as RezultatPotrivire;
        if (!anulat) {
          setBrand(salvata);
          setRezultat(rez);
          setEroare(null);
        }
      } catch (e) {
        if (!anulat) {
          setEroare(e instanceof Error ? e.message : "Nu am putut recalcula potrivirea; arăt rezultatul implicit.");
        }
      }
    })();

    return () => {
      anulat = true;
    };
  }, []);

  return (
    <>
      {eroare && (
        <p role="alert" style={{ maxWidth: 1320, margin: "16px auto 0", padding: "0 24px", color: "var(--risc-rosu)" }}>
          {eroare}
        </p>
      )}
      <EcranTop5 brand={brand} rezultat={rezultat} />
    </>
  );
}
