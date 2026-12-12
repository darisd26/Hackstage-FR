// „Cum colaborați”: reguli scurte pentru brand, calculate local din datele creatorului și ale brandului.
// Fără AI și fără cifre inventate: fiecare cifră din text vine din date, iar fiecare regulă își spune sursa.

import type { AmprentaBrand, PotrivireCreator } from "@/lib/types";
import { seReferaLa } from "./filtre";
import { fmtMultiplicator, listaRo, numeLuna } from "./format";
import type { CreatorMotor } from "./intrari";
import { PRAG_FORMAT } from "./explica";

export type TipRegula = "cere" | "evita" | "verifica";

export interface RegulaColaborare {
  tip: TipRegula;
  /** o propoziție, cu cifrele din date */
  text: string;
  /** de unde vin datele, în cuvinte */
  sursa: string;
}

/** Sub atât din media clipurilor obișnuite, clipurile lui sponsorizate merg slab: nu-i cere reclamă la cameră. */
export const PRAG_SPONSORIZATE = 0.75;

const medie = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length;

/** Cel mai bun format din clipuri (cel puțin 2 clipuri), când nu trece pragul de pe card. Cere cel puțin două formate. */
function formatDinClipuri(c: CreatorMotor): { format: string; multiplicator: number } | null {
  const cuCifre = c.clipuri.filter((k): k is typeof k & { vizualizari: number } => k.vizualizari !== null);
  if (cuCifre.length === 0) return null;
  const m = medie(cuCifre.map((k) => k.vizualizari));
  if (m <= 0) return null;
  const grupe = new Map<string, number[]>();
  for (const k of cuCifre) grupe.set(k.format, [...(grupe.get(k.format) ?? []), k.vizualizari]);
  if (grupe.size < 2) return null;
  let best: { format: string; multiplicator: number } | null = null;
  for (const [format, viz] of grupe) {
    if (viz.length < 2) continue;
    const mult = Math.round((medie(viz) / m) * 10) / 10;
    if (mult > 1 && (!best || mult > best.multiplicator)) best = { format, multiplicator: mult };
  }
  return best;
}

/** Raportul dintre media clipurilor sponsorizate și a celor obișnuite, sau null dacă nu se poate calcula. */
function raportSponsorizate(c: CreatorMotor): number | null {
  const sponsor = c.clipuri.filter((k) => k.sponsorizat !== null && k.vizualizari !== null).map((k) => k.vizualizari as number);
  const organic = c.clipuri.filter((k) => k.sponsorizat === null && k.vizualizari !== null).map((k) => k.vizualizari as number);
  if (sponsor.length === 0 || organic.length === 0) return null;
  const mo = medie(organic);
  return mo > 0 ? medie(sponsor) / mo : null;
}

export function reguliColaborare(brand: AmprentaBrand, creator: CreatorMotor, card: PotrivireCreator): RegulaColaborare[] {
  const cere: RegulaColaborare[] = [];
  const evita: RegulaColaborare[] = [];
  const verifica: RegulaColaborare[] = [];
  const rosu = card.semafor === "rosu";

  // ---- semnele de integritate: la semafor roșu nu recomandăm colaborarea, ci verificarea ----
  if (rosu) {
    const semne = card.semne.slice(0, 2).map((s) => s.text.replace(/\.$/, "")).join(" · ");
    verifica.push({
      tip: "verifica",
      text: `Nu recomandăm colaborarea până nu verifici: cere-i statisticile din cont și dovada creșterii. ${semne ? `Semne găsite: ${semne}.` : card.semafor_motiv}`,
      sursa: "Semafor roșu, din semnele de integritate",
    });
  } else if (card.semne.length > 0) {
    verifica.push({
      tip: "verifica",
      text: `Verifică înainte de contract: ${card.semne.map((s) => s.text.replace(/\.$/, "")).join(" · ")}.`,
      sursa: "Semnele de integritate de pe card",
    });
  }

  // ---- date ascunse ----
  const ascunse: string[] = [];
  if (card.er === null) ascunse.push("like-urile");
  if (creator.vizualizari_medii === null) ascunse.push("vizualizările");
  if (ascunse.length > 0) {
    verifica.push({
      tip: "verifica",
      text: `Are ${listaRo(ascunse)} ascunse: cere-i statisticile din cont înainte de contract. Scorul e estimat, cu încredere ${card.incredere === "medie" ? "medie" : card.incredere === "scazuta" ? "scăzută" : "ridicată"}.`,
      sursa: "Date ascunse în profil",
    });
  } else if (card.avertismente.some((a) => a.cod === "date_incomplete")) {
    verifica.push({
      tip: "verifica",
      text: "Datele nu ajung pentru toate semnele de urmăritori: cere-i statisticile din cont înainte de contract.",
      sursa: "Avertisment „date incomplete”",
    });
  }

  // ---- competitorul recent ----
  const comp = card.avertismente.find((a) => a.cod === "competitor_recent");
  if (comp) {
    verifica.push({
      tip: "verifica",
      text: `${comp.text} Verifică dacă mai are clipuri sau un contract activ cu el, înainte să semnezi.`,
      sursa: "Avertismentul „competitor recent”",
    });
  }

  // ---- ce să-i ceri (doar dacă nu e semafor roșu) ----
  if (!rosu) {
    if (card.ce_ii_merge) {
      cere.push({
        tip: "cere",
        text: `Cere-i un ${card.ce_ii_merge.format}: clipurile de acest fel fac ${fmtMultiplicator(card.ce_ii_merge.multiplicator)} media vizualizărilor sale.`,
        sursa: "Formatele din clipuri",
      });
    } else {
      const f = formatDinClipuri(creator);
      if (f) {
        cere.push({
          tip: "cere",
          text: `Cel mai bun format al său e „${f.format}”, cu ${fmtMultiplicator(f.multiplicator)} media, sub pragul de ${fmtMultiplicator(PRAG_FORMAT)}: diferența e mică, deci cere-i întâi un clip de probă.`,
          sursa: "Formatele din clipuri",
        });
      }
    }
    if (creator.campanii.length > 0 && creator.campanii.every((k) => k.la_timp)) {
      const n = creator.campanii.length;
      cere.push({
        tip: "cere",
        text: `A livrat la timp ${n === 1 ? "singura campanie anterioară" : `toate cele ${n} campanii anterioare`}: poți cere un calendar de postare cu date fixe.`,
        sursa: "Campaniile anterioare",
      });
    }
  }
  for (const k of creator.campanii.filter((x) => !x.la_timp)) {
    verifica.push({
      tip: "verifica",
      text: `A întârziat la campania cu ${k.brand} (${numeLuna(k.data)}): pune data postării în contract.`,
      sursa: "Campaniile anterioare",
    });
  }

  // ---- ce să nu-i ceri ----
  for (const l of creator.linii_rosii_proprii) {
    evita.push({ tip: "evita", text: `Nu-i cere reclamă la ${l}: e una dintre liniile sale roșii.`, sursa: "Liniile roșii ale creatorului" });
  }
  const ceVinde = `${brand.industrie} ${brand.produs}`;
  for (const e of creator.exclusivitati) {
    const acopera = seReferaLa(e, ceVinde);
    evita.push({
      tip: "evita",
      text: acopera
        ? `Are exclusivitate activă în ${e}, care acoperă industria ta: nu poți colabora cât ține exclusivitatea.`
        : `Are exclusivitate activă în ${e}: nu-i cere produse din această categorie.`,
      sursa: "Exclusivitățile active ale creatorului",
    });
  }
  const subiecte = creator.amprenta?.subiecte ?? [];
  const liniiBrand = [...brand.linii_rosii, ...brand.linii_rosii_altele];
  for (const linie of liniiBrand) {
    const gasit = subiecte.find((s) => s.subiect === linie);
    if (gasit) {
      evita.push({
        tip: "evita",
        text: `Postează despre ${linie}, linie roșie a ta: „${gasit.citat}”. Nu-i cere conținut apropiat de acest subiect.`,
        sursa: "Subiectele găsite în clipuri și liniile tale roșii",
      });
    } else if (seReferaLa(linie, `${creator.nisa_afisata} ${creator.amprenta?.valori.join(" ") ?? ""}`)) {
      evita.push({
        tip: "evita",
        text: `Nișa sa atinge linia ta roșie „${linie}”: scrie-o în brief ca să nu apară în clip.`,
        sursa: "Liniile tale roșii și nișa sa",
      });
    }
  }
  for (const g of card.avertismente.filter((a) => a.cod === "subiect_gri")) {
    evita.push({ tip: "evita", text: g.text, sursa: "Subiecte sensibile găsite în clipuri" });
  }
  const rs = raportSponsorizate(creator);
  if (rs !== null && rs < PRAG_SPONSORIZATE) {
    evita.push({
      tip: "evita",
      text: `Nu-i cere o reclamă la cameră: clipurile sale sponsorizate fac ${fmtMultiplicator(rs)} față de cele obișnuite.`,
      sursa: "Clipurile sponsorizate, față de cele obișnuite",
    });
  }

  return [...cere, ...evita, ...verifica];
}
