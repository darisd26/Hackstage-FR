// Amprenta corectată pe ecranul 3 ajunge pe ecranul 4 prin sessionStorage (aceeași filă).
// Tot aici păstrăm și datele introduse pe ecranul 2 (orice site + detalii despre firmă) pentru ecranul 3.
import type { AmprentaBrand } from "@/lib/types";

const CHEIE = "ovrlap:amprenta";
const CHEIE_BRIEF = "ovrlap:brief";

export interface BriefCustom {
  url?: string;
  produs?: string;
  detalii?: string;
  brief?: string;
}

export function salveazaAmprenta(a: AmprentaBrand): void {
  try {
    sessionStorage.setItem(CHEIE, JSON.stringify(a));
  } catch {
    /* fără sessionStorage: ecranul 4 rămâne pe brandul din demo */
  }
}

export function citesteAmprenta(): AmprentaBrand | null {
  try {
    const t = sessionStorage.getItem(CHEIE);
    return t ? (JSON.parse(t) as AmprentaBrand) : null;
  } catch {
    return null;
  }
}

export function stergeAmprenta(): void {
  try {
    sessionStorage.removeItem(CHEIE);
  } catch {
    /* nimic */
  }
}

export function salveazaBriefCustom(b: BriefCustom): void {
  try {
    sessionStorage.setItem(CHEIE_BRIEF, JSON.stringify(b));
  } catch {
    /* nimic */
  }
}

export function citesteBriefCustom(): BriefCustom | null {
  try {
    const t = sessionStorage.getItem(CHEIE_BRIEF);
    return t ? (JSON.parse(t) as BriefCustom) : null;
  } catch {
    return null;
  }
}

