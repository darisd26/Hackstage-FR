// Formatul românesc al cifrelor: 1.234,5 · 8.000 € · 7,8% · 160K. Fără Intl, ca rezultatul să fie la fel pe orice mașină.

function grupeaza(parteIntreaga: string): string {
  return parteIntreaga.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** 1234.5 → „1.234,5”. Zecimalele de la coadă care sunt 0 se scot (7,0 → 7), până la `maxZecimale`. */
export function fmtNumar(x: number, maxZecimale = 0): string {
  if (!Number.isFinite(x)) return "–";
  const semn = x < 0 ? "-" : "";
  const [intreg, zec = ""] = Math.abs(x).toFixed(maxZecimale).split(".");
  const zecCurat = zec.replace(/0+$/, "");
  return semn + grupeaza(intreg!) + (zecCurat ? "," + zecCurat : "");
}

/** Ca `fmtNumar`, dar păstrează toate zecimalele cerute (4,0). */
export function fmtNumarFix(x: number, zecimale: number): string {
  if (!Number.isFinite(x)) return "–";
  const semn = x < 0 ? "-" : "";
  const [intreg, zec] = Math.abs(x).toFixed(zecimale).split(".");
  return semn + grupeaza(intreg!) + (zec ? "," + zec : "");
}

/** 7.8 → „7,8%”, 70 → „70%”. Procentele din contract sunt numere 0–100. */
export function fmtProcent(x: number, maxZecimale = 1): string {
  return fmtNumar(x, maxZecimale) + "%";
}

/** 8000 → „8.000 €”; 15.6 → „15,6 €” cu `zecimale` = 1. */
export function fmtEur(x: number, zecimale = 0): string {
  return fmtNumar(x, zecimale) + " €";
}

/** 160000 → „160K”, 12800 → „12,8K”, 1250000 → „1,3M”, 900 → „900”. */
export function fmtK(n: number): string {
  const a = Math.abs(n);
  if (a >= 1_000_000) return fmtNumar(n / 1_000_000, 1) + "M";
  if (a >= 100_000) return fmtNumar(n / 1000, 0) + "K";
  if (a >= 1_000) return fmtNumar(n / 1000, 1) + "K";
  return fmtNumar(n, 0);
}

/** 2.1 → „2,1×”. */
export function fmtMultiplicator(m: number): string {
  return fmtNumar(m, 1) + "×";
}

const LUNI = [
  "ianuarie",
  "februarie",
  "martie",
  "aprilie",
  "mai",
  "iunie",
  "iulie",
  "august",
  "septembrie",
  "octombrie",
  "noiembrie",
  "decembrie",
];

/** „2026-11” sau „2026-11-03” → „noiembrie”; cu `anul` și anul, dacă e diferit de `aziAn`. */
export function numeLuna(data: string, aziAn?: number): string {
  const [an, luna] = data.split("-").map(Number);
  const nume = LUNI[(luna ?? 1) - 1] ?? data;
  return aziAn !== undefined && an !== undefined && an !== aziAn ? `${nume} ${an}` : nume;
}

/** „18-24” → „18–24” (cratimă lungă, ca în texte). */
export function fmtGrupa(g: string): string {
  return g.replace("-", "–");
}

/** ["București", "Cluj"] → „București și Cluj”; trei → „A, B și C”. */
export function listaRo(elemente: string[]): string {
  if (elemente.length <= 1) return elemente.join("");
  return elemente.slice(0, -1).join(", ") + " și " + elemente[elemente.length - 1];
}
