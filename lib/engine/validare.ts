// Validarea minimă a intrării la POST /api/match: destul cât motorul să nu cadă pe o amprentă stricată.
// Nu înlocuiește editarea de pe ecranul 3; doar refuză ce nu se poate calcula (400).

import type { AmprentaBrand } from "@/lib/types";

const GRUPE = ["13-17", "18-24", "25-34", "35-44", "45+"];
const AXE = ["umor", "seriozitate", "energie", "eleganta", "autenticitate", "controversa"];

const esteObiect = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const esteNumar = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
const listaTexte = (x: unknown): x is string[] => Array.isArray(x) && x.every((e) => typeof e === "string");

export type RezultatValidare = { ok: true; amprenta: AmprentaBrand } | { ok: false; eroare: string };

export function valideazaCerere(corp: unknown): RezultatValidare {
  if (!esteObiect(corp) || !esteObiect(corp.amprenta)) return { ok: false, eroare: "Lipsește „amprenta” din cerere." };
  const a = corp.amprenta;

  if (typeof a.id !== "string" || a.id === "") return { ok: false, eroare: "amprenta.id lipsește." };
  if (typeof a.industrie !== "string") return { ok: false, eroare: "amprenta.industrie lipsește." };
  if (typeof a.platforma_principala !== "string" || a.platforma_principala === "")
    return { ok: false, eroare: "amprenta.platforma_principala lipsește." };
  if (!esteNumar(a.buget_eur) || a.buget_eur < 0) return { ok: false, eroare: "amprenta.buget_eur trebuie să fie un număr pozitiv sau 0." };

  const pt = a.public_tinta;
  if (!esteObiect(pt)) return { ok: false, eroare: "amprenta.public_tinta lipsește." };
  if (!esteObiect(pt.varsta) || !GRUPE.every((g) => esteNumar((pt.varsta as Record<string, unknown>)[g])))
    return { ok: false, eroare: "amprenta.public_tinta.varsta trebuie să aibă cele 5 grupe de vârstă." };
  if (!esteObiect(pt.gen) || !esteNumar(pt.gen.B) || !esteNumar(pt.gen.F))
    return { ok: false, eroare: "amprenta.public_tinta.gen trebuie să aibă B și F." };
  if (pt.orase !== undefined && !listaTexte(pt.orase)) return { ok: false, eroare: "amprenta.public_tinta.orase trebuie să fie o listă de texte." };

  if (!listaTexte(a.valori)) return { ok: false, eroare: "amprenta.valori trebuie să fie o listă de texte." };
  if (!esteObiect(a.ton) || !AXE.every((x) => esteNumar((a.ton as Record<string, unknown>)[x])))
    return { ok: false, eroare: "amprenta.ton trebuie să aibă cele 6 axe." };
  if (!listaTexte(a.linii_rosii)) return { ok: false, eroare: "amprenta.linii_rosii trebuie să fie o listă de texte." };
  if (a.competitori !== undefined && !listaTexte(a.competitori)) return { ok: false, eroare: "amprenta.competitori trebuie să fie o listă de texte." };

  let cati = { min: 3, max: 5 };
  if (a.cati_creatori !== undefined) {
    const c = a.cati_creatori;
    if (!esteObiect(c) || !esteNumar(c.min) || !esteNumar(c.max) || c.max < 1)
      return { ok: false, eroare: "amprenta.cati_creatori trebuie să aibă min și max." };
    cati = { min: c.min, max: c.max };
  }

  const amprenta = {
    ...(a as unknown as AmprentaBrand),
    public_tinta: { ...(pt as unknown as AmprentaBrand["public_tinta"]), orase: (pt.orase as string[] | undefined) ?? [] },
    linii_rosii_altele: listaTexte(a.linii_rosii_altele) ? a.linii_rosii_altele : [],
    competitori: (a.competitori as string[] | undefined) ?? [],
    platforme: listaTexte(a.platforme) && a.platforme.length > 0 ? a.platforme : [a.platforma_principala],
    produs: typeof a.produs === "string" ? a.produs : "",
    obiectiv: typeof a.obiectiv === "string" ? a.obiectiv : "notorietate",
    cati_creatori: cati,
  } satisfies AmprentaBrand;
  return { ok: true, amprenta };
}
