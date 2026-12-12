// „De ce”-ul de pe card, din șablon, fără AI (anexe/03 pasul 4): fiecare cifră vine din date sau din formulă.
// Tot ce e text pentru oameni (de_ce, atentie, semafor_motiv, semne, avertismente, ce_ii_merge) se scrie aici.

import type { AmprentaBrand, Avertisment, CeiiMerge, CodAvertisment, CodSemn, GrupaVarsta, Semn } from "@/lib/types";
import type { CompetitorRecent } from "./adaptor";
import { fmtEur, fmtGrupa, fmtMultiplicator, fmtNumar, fmtNumarFix, fmtProcent, listaRo, numeLuna } from "./format";
import type { CreatorMotor, SubiectGasit } from "./intrari";
import type { RezultatPredictie } from "./predictie";
import type { ReperNisa } from "./reper";
import { GRUPE_VARSTA, PONDERI, type RezultatScor } from "./score";

export interface ContextExplicatie {
  brand: AmprentaBrand;
  creator: CreatorMotor;
  reper: ReperNisa;
  scor: RezultatScor;
  predictie: RezultatPredictie;
  gri: SubiectGasit[];
  competitor: CompetitorRecent | null;
  /** „AAAA-LL-ZZ” */
  azi: string;
}

const aziAn = (azi: string) => Number(azi.slice(0, 4));

// ---------- Semne de urmăritori neautentici ----------

function celMaiMareSalt(lunar: number[]): { crestere: number; procent: number } | null {
  let best: { crestere: number; procent: number } | null = null;
  for (let i = 1; i < lunar.length; i++) {
    const inainte = lunar[i - 1]!;
    if (inainte <= 0) continue;
    const crestere = lunar[i]! - inainte;
    const procent = (crestere / inainte) * 100;
    if (!best || procent > best.procent) best = { crestere, procent };
  }
  return best;
}

function celMaiMareaScadere(lunar: number[]): number {
  let max = 0;
  for (let i = 1; i < lunar.length; i++) {
    const inainte = lunar[i - 1]!;
    if (inainte > 0) max = Math.max(max, ((inainte - lunar[i]!) / inainte) * 100);
  }
  return max;
}

function fmtUrmaritori(n: number): string {
  return n >= 1000 ? fmtNumar(Math.round(n / 1000), 0) + "K" : fmtNumar(n, 0);
}

/** Textul unui semn, cu cifrele lui. Formularea e „semne de…”, niciodată un verdict despre persoană. */
export function textSemn(cod: CodSemn, c: CreatorMotor, reper: ReperNisa): string {
  switch (cod) {
    case "s1": {
      const salt = celMaiMareSalt(c.urmaritori_lunari);
      if (!salt) return "Salt de urmăritori fără explicație.";
      return `+${fmtUrmaritori(salt.crestere)} urmăritori într-o lună (+${fmtProcent(salt.procent, 0)}), fără clip viral.`;
    }
    case "s2": {
      const raport = c.vizualizari_medii !== null && c.urmaritori > 0 ? (c.vizualizari_medii / c.urmaritori) * 100 : 0;
      return `Vizualizările sunt ${fmtProcent(raport)} din urmăritori (în nișă: ${fmtProcent(reper.R)}).`;
    }
    case "s3":
      return `Implicarea e ${fmtProcent(c.er ?? 0)}, față de ${fmtProcent(reper.M)} în nișă.`;
    case "s4":
      return `Salvările și distribuirile sunt ${fmtProcent(c.q ?? 0)} din like-uri (în nișă: ${fmtProcent(reper.Q)}).`;
    case "s5":
      return `${fmtProcent(c.comentarii_generice ?? 0, 0)} din comentarii sunt generice.`;
    case "s6":
      return `Pierde ${fmtProcent(celMaiMareaScadere(c.urmaritori_lunari))} din urmăritori într-o lună.`;
  }
}

export function semneCuText(ctx: ContextExplicatie): Semn[] {
  return ctx.scor.semne_afisate.map((s) => ({
    cod: s.cod,
    valoare: Math.round(s.valoare * 100) / 100,
    text: textSemn(s.cod, ctx.creator, ctx.reper),
  }));
}

// ---------- Avertismente ----------

function textCompetitor(comp: CompetitorRecent, azi: string): string {
  return `A lucrat în ${numeLuna(comp.data, aziAn(azi))} cu ${comp.brand}.`;
}

function textGri(g: SubiectGasit[]): string {
  const subiecte = [...new Set(g.map((x) => x.subiect))];
  return `Postează despre ${listaRo(subiecte)}, care nu e pe liniile tale roșii: „${g[0]!.citat}”.`;
}

const TEXT_DATE_INCOMPLETE = "Date insuficiente pentru semnele de urmăritori; scor estimat, încredere scăzută.";

export function avertismenteCuText(ctx: ContextExplicatie): Avertisment[] {
  const semne = semneCuText(ctx);
  return ctx.scor.avertismente.map((cod: CodAvertisment) => {
    switch (cod) {
      case "competitor_recent":
        return { cod, text: ctx.competitor ? textCompetitor(ctx.competitor, ctx.azi) : "A lucrat recent cu un competitor." };
      case "subiect_gri":
        return { cod, text: textGri(ctx.gri) };
      case "date_incomplete":
        return { cod, text: TEXT_DATE_INCOMPLETE };
      case "semn_puternic": {
        const tare = semne.find((s) => s.valoare >= 0.8);
        return { cod, text: tare ? `Semn puternic de urmăritori neautentici: ${tare.text}` : "Un semn de urmăritori neautentici e foarte puternic." };
      }
    }
  });
}

// ---------- Cifre ascunse ----------

export function textCifreAscunse(c: CreatorMotor): string | null {
  if (c.er === null) return "Like-urile sunt ascunse; scor estimat, încredere medie. Cere-i statisticile.";
  if (c.vizualizari_medii === null) return "Vizualizările sunt ascunse; le-am estimat din urmăritori, încredere medie. Cere-i statisticile.";
  return null;
}

// ---------- Semafor: motivul ----------

export function semaforMotiv(ctx: ContextExplicatie): string {
  if (ctx.scor.semafor === "verde") return "Niciun semn de risc.";
  const semne = semneCuText(ctx);
  const motive: string[] = [];
  if (semne.length > 0) {
    motive.push(`Semne de urmăritori neautentici: ${semne.slice(0, 2).map((s) => s.text.replace(/\.$/, "")).join(" · ")}.`);
  }
  if (ctx.gri.length > 0) motive.push(textGri(ctx.gri));
  if (ctx.competitor) motive.push(textCompetitor(ctx.competitor, ctx.azi));
  if (ctx.scor.avertismente.includes("date_incomplete")) motive.push(TEXT_DATE_INCOMPLETE);
  if (motive.length === 0) motive.push(`Integritate medie (${fmtNumarFix(ctx.scor.componente.I, 2)}).`);
  return motive.slice(0, 2).join(" ");
}

// ---------- Atenție: cel mai puternic lucru ----------

/** Ordinea: semn foarte puternic > linie roșie aproape atinsă (subiect gri) > competitor recent > alt semn > cifre ascunse. */
export function atentie(ctx: ContextExplicatie): string | null {
  const semne = semneCuText(ctx);
  const tare = semne.find((s) => s.valoare >= 0.8);
  if (tare) return `Semn de urmăritori neautentici: ${tare.text}`;
  if (ctx.gri.length > 0) return textGri(ctx.gri);
  if (ctx.competitor) return textCompetitor(ctx.competitor, ctx.azi);
  if (semne.length > 0) return `Semn de urmăritori neautentici: ${semne[0]!.text}`;
  if (ctx.scor.avertismente.includes("date_incomplete") && ctx.scor.detalii.S_necunoscut) return TEXT_DATE_INCOMPLETE;
  return textCifreAscunse(ctx.creator);
}

// ---------- „Ce îi merge” ----------

export const PRAG_FORMAT = 1.3;
export const MIN_CLIPURI_FORMAT = 2;

/** Formatul cu cel puțin 2 clipuri și cel puțin 1,3× media; dacă sunt mai multe, cel mai bun. */
export function ceIiMerge(c: CreatorMotor): (CeiiMerge & { clipuri: number }) | null {
  const cuCifre = c.clipuri.filter((k): k is typeof k & { vizualizari: number } => k.vizualizari !== null);
  if (cuCifre.length === 0) return null;
  const medie = cuCifre.reduce((s, k) => s + k.vizualizari, 0) / cuCifre.length;
  if (medie <= 0) return null;
  const grupe = new Map<string, number[]>();
  for (const k of cuCifre) grupe.set(k.format, [...(grupe.get(k.format) ?? []), k.vizualizari]);
  let best: { format: string; m: number; n: number } | null = null;
  for (const [format, viz] of grupe) {
    if (viz.length < MIN_CLIPURI_FORMAT) continue;
    const m = viz.reduce((s, v) => s + v, 0) / viz.length / medie;
    if (m >= PRAG_FORMAT && (!best || m > best.m)) best = { format, m, n: viz.length };
  }
  if (!best) return null;
  const multiplicator = Math.round(best.m * 10) / 10;
  return {
    format: best.format,
    multiplicator,
    clipuri: best.n,
    sfat: `Cere-i un ${best.format}, nu o reclamă la cameră.`,
  };
}

// ---------- „De ce” ----------

function grupaTinta(brand: AmprentaBrand): GrupaVarsta {
  let best: GrupaVarsta = "18-24";
  let max = -1;
  for (const g of GRUPE_VARSTA) {
    if ((brand.public_tinta.varsta[g] ?? 0) > max) {
      max = brand.public_tinta.varsta[g] ?? 0;
      best = g;
    }
  }
  return best;
}

/** Componenta cu cea mai mare contribuție la scor (pondere × valoare) dintre A, V, P, B. I e semaforul, nu un motiv de potrivire. */
export function componentaDominanta(componente: RezultatScor["componente"]): "A" | "V" | "P" | "B" {
  let best: "A" | "V" | "P" | "B" = "A";
  let max = -1;
  for (const k of ["A", "V", "P", "B"] as const) {
    const v = PONDERI[k] * componente[k];
    if (v > max + 1e-12) {
      max = v;
      best = k;
    }
  }
  return best;
}

function propozitia1(ctx: ContextExplicatie): string {
  const { brand, creator: c, scor, reper, predictie } = ctx;
  switch (componentaDominanta(scor.componente)) {
    case "A": {
      const g = grupaTinta(brand);
      const x = c.audienta.varsta[g] ?? 0;
      const y = brand.public_tinta.varsta[g] ?? 0;
      const orase = brand.public_tinta.orase;
      const procOrase = procentOrase(c, orase);
      const unde = orase.length ? `; ${fmtProcent(procOrase, 0)} e în ${listaRo(orase)}` : "";
      return `${fmtProcent(x, 0)} din public are ${fmtGrupa(g)} de ani, ținta ta e ${fmtProcent(y, 0)}${unde}.`;
    }
    case "V": {
      const k = scor.detalii.valori_comune.length;
      const n = brand.valori.length;
      const ton = fmtProcent(scor.detalii.potrivire_ton * 100, 0);
      const lista = k > 0 ? `: ${scor.detalii.valori_comune.join(", ")}` : "";
      return `Are ${k} din ${n} valori ale tale${lista}. Tonul se potrivește în proporție de ${ton}.`;
    }
    case "P": {
      const r = predictie.r;
      const campanii = r !== null ? `; campaniile lui au mers ${fmtMultiplicator(r)} față de clipurile obișnuite` : "";
      if (c.er !== null) return `Implicare ${fmtProcent(c.er)}, față de ${fmtProcent(reper.M)} în nișă${campanii}.`;
      return r !== null ? `Campaniile au mers ${fmtMultiplicator(r)} față de clipurile obișnuite.` : "Performanța e estimată la nivelul nișei.";
    }
    case "B": {
      const cost = predictie.cost_la_1000_eur;
      if (cost === null) return `Onorariul de ${fmtEur(c.onorariu_eur)} e ${fmtProcent(scor.detalii.onorariu_din_buget * 100, 0)} din bugetul tău.`;
      const fata = cost < reper.CPM ? "sub" : cost > reper.CPM ? "peste" : "la nivelul";
      return `~${fmtNumar(cost, 1)} € la 1.000 de vizualizări, ${fata} reperul nișei (${fmtNumar(reper.CPM, 0)} €).`;
    }
  }
}

function procentOrase(c: CreatorMotor, orase: string[]): number {
  const set = new Set(orase.map((o) => o.toLocaleLowerCase("ro")));
  return c.audienta.orase.filter((o) => set.has(o.oras.toLocaleLowerCase("ro"))).reduce((s, o) => s + o.procent, 0);
}

export function deCe(ctx: ContextExplicatie): string {
  const merge = ceIiMerge(ctx.creator);
  const p1 = propozitia1(ctx);
  if (!merge) return p1;
  return `${p1} La formatul „${merge.format}” are ${fmtMultiplicator(merge.multiplicator)} media (${merge.clipuri} clipuri). Cere-i un ${merge.format}.`;
}
