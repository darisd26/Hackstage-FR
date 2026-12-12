// Amprenta corectată pe ecranul 3 ajunge pe ecranul 4 prin sessionStorage (aceeași filă).
// Ecranul 4 o trimite la /api/match și afișează rezultatul calculat din amprenta corectată.
import type { AmprentaBrand } from "@/lib/types";

const CHEIE = "ovrlap:amprenta";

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
