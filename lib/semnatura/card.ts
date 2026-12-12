// Cardul de potrivire de distribuit (imagine 9:16, 1080 × 1920): părțile pure, fără DOM.
// Desenul buclelor e un SVG (șir de text); numele, scorul și „de ce”-ul se scriu pe canvas, cu fonturile paginii,
// fiindcă un SVG încărcat ca imagine nu vede fonturile încărcate de pagină.

import { CULORI } from "@/lib/design/tokens";
import { construiesteSemnatura, type Punct } from "./forma";

export const CARD_LATIME = 1080;
export const CARD_INALTIME = 1920;

/** Zona din card în care se desenează buclele (unități de card). */
export const ZONA_BUCLE = { x: 0, y: 520, latime: 1080, inaltime: 640 } as const;

export interface DateCard {
  numeBrand: string;
  numeCreator: string;
  scor: number;
  deCe: string;
  tonBrand: number[];
  tonCreator: number[];
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** SVG-ul buclelor pentru card (fără text), la dimensiunea zonei. Intersecția e portocalie plin. */
export function svgBucleCard(d: Pick<DateCard, "tonBrand" | "tonCreator" | "scor">): { svg: string; centruIntersectie: Punct } {
  const s = construiesteSemnatura({
    brand: d.tonBrand,
    creator: d.tonCreator,
    scor: d.scor,
    latime: ZONA_BUCLE.latime,
    inaltime: ZONA_BUCLE.inaltime,
    rMax: 290,
  });
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${ZONA_BUCLE.latime}" height="${ZONA_BUCLE.inaltime}" viewBox="0 0 ${ZONA_BUCLE.latime} ${ZONA_BUCLE.inaltime}">` +
    `<defs><clipPath id="b"><path d="${s.caleBrand}"/></clipPath></defs>` +
    `<path d="${s.caleBrand}" fill="${CULORI.indigo}" fill-opacity="0.12" stroke="${CULORI.indigo}" stroke-width="6" stroke-linejoin="round"/>` +
    `<path d="${s.caleCreator}" fill="${CULORI.portocaliu}" fill-opacity="0.12" stroke="${CULORI.portocaliu}" stroke-width="6" stroke-linejoin="round"/>` +
    `<path d="${s.caleCreator}" fill="${CULORI.portocaliu}" clip-path="url(#b)"/>` +
    `</svg>`;
  return { svg, centruIntersectie: s.centruIntersectie };
}

/** Împarte un text în rânduri de cel mult `latimeMax`; dacă nu încape în `maxRanduri`, ultimul rând se termină cu „…”. */
export function imparteInRanduri(text: string, latimeMax: number, masoara: (s: string) => number, maxRanduri: number): string[] {
  const cuvinte = text.split(/\s+/).filter(Boolean);
  const randuri: string[] = [];
  let curent = "";
  let i = 0;
  for (; i < cuvinte.length; i++) {
    const w = cuvinte[i]!;
    const incearca = curent ? `${curent} ${w}` : w;
    if (masoara(incearca) <= latimeMax || !curent) {
      curent = incearca;
    } else {
      randuri.push(curent);
      curent = w;
      if (randuri.length === maxRanduri) break;
    }
  }
  if (randuri.length < maxRanduri && curent) {
    randuri.push(curent);
    i = cuvinte.length;
  }
  if (i < cuvinte.length || (randuri.length === maxRanduri && curent && !randuri.includes(curent) && i < cuvinte.length)) {
    let ultim = randuri[maxRanduri - 1]!;
    while (ultim && masoara(ultim + "…") > latimeMax) ultim = ultim.slice(0, -1).trimEnd();
    randuri[maxRanduri - 1] = ultim + "…";
  }
  return randuri;
}

export function numeFisierCard(brandId: string, creatorId: string): string {
  return `ovrlap-${brandId}-${creatorId}.png`.replace(/[^a-z0-9._-]/gi, "-");
}

export const TEXT_ALT_CARD = (d: Pick<DateCard, "numeBrand" | "numeCreator" | "scor">) =>
  `Cardul de potrivire: ${esc(d.numeBrand)} × ${esc(d.numeCreator)}, ${d.scor}% potrivire`;
