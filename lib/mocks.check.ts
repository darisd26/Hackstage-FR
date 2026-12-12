// Verificare de tipuri pentru mocks/*.json. Nu se rulează, doar `tsc --noEmit` le verifică.
//
// TypeScript lărgește valorile de string din JSON la `string`, deci uniunile (ex. "verde" | "galben" | "rosu")
// nu pot fi verificate la compilare. Pentru asta, fiecare tip din types.ts e „lărgit” (Lat<T>): cheile,
// nivelurile de imbricare, tipurile numerice/booleene, null-urile și câmpurile opționale sunt verificate strict,
// iar câmpurile de string-uri din uniuni sunt verificate doar ca string. Apartenența la liste se verifică separat.
import type { AmprentaBrand, RezultatPotrivire, EvenimentProgres } from "@/lib/types";
import mockBrand from "@/data/mock-brand.json";
import mockMatch from "@/data/mock-match.json";
import mockSse from "@/data/mock-sse.json";

type Lat<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? Lat<U>[]
    : T extends object
      ? { [K in keyof T]: Lat<T[K]> }
      : T;

const brand: Lat<AmprentaBrand> = mockBrand;
const match: Lat<RezultatPotrivire> = mockMatch;
const sse: { brand: Lat<EvenimentProgres>[]; analiza_creator: Lat<EvenimentProgres>[] } = mockSse;

export { brand, match, sse };
