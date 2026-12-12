// Formate de cifre în stil românesc (anexe/03, build-plan/Daris/03_design_ovrlap.md): 1.234,5 · 8.000 € · 7,8%.
// Funcții pure, fără dependențe.

const LIPSA = "–";

function grupeazaMii(parteIntreaga: string): string {
  return parteIntreaga.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/**
 * „1.234,5”: punct la mii, virgulă la zecimale.
 * Fără `zecimale`: cel mult 2 zecimale, fără zerouri la coadă (8000 → „8.000”, 1234.5 → „1.234,5”).
 * Cu `zecimale`: exact atâtea zecimale.
 */
export function formatNumar(n: number, zecimale?: number): string {
  if (!Number.isFinite(n)) return LIPSA;
  const abs = Math.abs(n);
  const text = zecimale === undefined ? String(Number(abs.toFixed(2))) : abs.toFixed(Math.max(0, zecimale));
  const [intreg, fractie] = text.split(".");
  const corp = grupeazaMii(intreg) + (fractie ? `,${fractie}` : "");
  const esteZero = /^[0.,]*$/.test(corp);
  return n < 0 && !esteZero ? `-${corp}` : corp;
}

/** „8.000 €” (euro întregi). */
export function formatEur(n: number): string {
  if (!Number.isFinite(n)) return LIPSA;
  return `${formatNumar(Math.round(n), 0)} €`;
}

/** „7,8%”; întregii nu poartă „,0” („72%”). `n` e deja în procente (0–100). */
export function formatProcent(n: number, zecimale = 1): string {
  if (!Number.isFinite(n)) return LIPSA;
  const text = formatNumar(n, zecimale);
  const fara = text.includes(",") ? text.replace(/,0+$/, "") : text;
  return `${fara}%`;
}

/** „45K”, „1,2M”: o zecimală, fără „,0”. Sub 1.000 rămâne numărul întreg. */
export function formatCompact(n: number): string {
  if (!Number.isFinite(n)) return LIPSA;
  const abs = Math.abs(n);
  const semn = n < 0 ? "-" : "";
  if (abs < 1000) return `${semn}${formatNumar(Math.round(abs), 0)}`;
  const unitati: [number, string][] = [
    [1e9, "B"],
    [1e6, "M"],
    [1e3, "K"],
  ];
  for (let i = 0; i < unitati.length; i++) {
    const [prag, sufix] = unitati[i];
    if (abs < prag) continue;
    let valoare = Math.round((abs / prag) * 10) / 10;
    let litera = sufix;
    // 999.950 → 1000K trebuie să devină 1M
    if (valoare >= 1000 && i > 0) {
      valoare = Math.round((abs / unitati[i - 1][0]) * 10) / 10;
      litera = unitati[i - 1][1];
    }
    const text = formatNumar(valoare, 1).replace(/,0$/, "");
    return `${semn}${text}${litera}`;
  }
  return `${semn}${formatNumar(abs)}`;
}
