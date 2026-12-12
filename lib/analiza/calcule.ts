// Calcule pure pentru analiza creatorilor (Pasul 4): procente de comentarii, verificarea citatelor,
// construirea textelor trimise AI-ului. Fără rețea, fără AI. Importuri relative (worker-ul rulează cu tsx).

import { z } from "zod";
import type { CreatorMotor } from "../engine/intrari";

// ---------- Comentarii ----------

export type EtichetaComentariu = "gen" | "poz" | "intre" | "crit" | "tox";

const ETICHETE: EtichetaComentariu[] = ["gen", "poz", "intre", "crit", "tox"];

/** Procente 0–100, rotunjite la întreg, din numărul de etichete. Listă goală → toate 0. */
export function procenteComentarii(etichete: EtichetaComentariu[]): Record<EtichetaComentariu, number> {
  const rezultat: Record<EtichetaComentariu, number> = { gen: 0, poz: 0, intre: 0, crit: 0, tox: 0 };
  const total = etichete.length;
  if (total === 0) return rezultat;
  const numarate: Record<EtichetaComentariu, number> = { gen: 0, poz: 0, intre: 0, crit: 0, tox: 0 };
  for (const e of etichete) {
    if (ETICHETE.includes(e)) numarate[e] += 1;
  }
  for (const e of ETICHETE) rezultat[e] = Math.round((numarate[e] * 100) / total);
  return rezultat;
}

/** Pragul de comentarii toxice (%), strict peste care se avertizează. */
export const PRAG_TOXIC = 30;

export function pesteToxic(procente: Record<EtichetaComentariu, number>): boolean {
  return procente.tox > PRAG_TOXIC;
}

// ---------- Citate ----------

/**
 * Litere mici, spații multiple → unul, ghilimele „ ” “ « » " ' ’ ‘ scoase,
 * fără punctuație/simboluri la capete. Diacriticele rămân.
 */
export function normalizeazaText(s: string): string {
  return s
    .toLowerCase()
    .replace(/[„”“‟«»"'’‘‚`]/g, "")
    .replace(/\s+/g, " ")
    .replace(/^[\p{P}\p{S}\s]+|[\p{P}\p{S}\s]+$/gu, "");
}

/** Citatul normalizat apare ca subșir într-o sursă normalizată. Citat sub 8 caractere → false. */
export function citatExista(citat: string, surse: string[]): boolean {
  const c = normalizeazaText(citat);
  if (c.length < 8) return false;
  return surse.some((s) => normalizeazaText(s).includes(c));
}

// ---------- Intrarea trimisă AI-ului ----------

export type IntrareAnaliza = {
  creator_id: string;
  handle: string;
  nisa_afisata: string;
  oras: string;
  bio: string | null;
  clipuri: { nr: number; titlu: string; transcriere: string | null; sponsorizat: string | null }[];
  comentarii: { nr: number; text: string }[];
  presa: { publicatie: string; data: string; titlu: string; rezumat: string }[];
};

// Zod 4 scoate cheile necunoscute (vizualizari, eticheta, descriere etc.): ce nu e listat aici nu ajunge la AI.
const TexteCreatorSchema = z.object({
  bio: z.string().nullable().optional(),
  clipuri: z.array(
    z.object({
      nr: z.number(),
      titlu: z.string(),
      transcriere: z.string().nullable().optional(),
    }),
  ),
  comentarii: z.array(z.object({ nr: z.number(), text: z.string() })),
  presa: z.array(
    z.object({
      publicatie: z.string(),
      data: z.string(),
      titlu: z.string(),
      rezumat: z.string(),
    }),
  ),
});

type TexteCreator = z.infer<typeof TexteCreatorSchema>;

/** Acceptă fișierul întreg (cheie = id creator) sau direct intrarea creatorului. Invalid → null. */
function extrageTexte(texte: unknown, creatorId: string): TexteCreator | null {
  if (texte === null || typeof texte !== "object" || Array.isArray(texte)) return null;
  const obiect = texte as Record<string, unknown>;
  const candidat = Object.prototype.hasOwnProperty.call(obiect, creatorId) ? obiect[creatorId] : obiect;
  const rezultat = TexteCreatorSchema.safeParse(candidat);
  return rezultat.success ? rezultat.data : null;
}

/**
 * Textele trimise AI-ului, FĂRĂ cifre de performanță (vizualizări, ER, urmăritori, onorariu) și fără
 * etichetele comentariilor. Fără `texte` valide: descrierea clipurilor din CreatorMotor, comentarii și presă goale.
 */
export function construiesteIntrare(creator: CreatorMotor, texte?: unknown): IntrareAnaliza {
  const baza = {
    creator_id: creator.id,
    handle: creator.handle,
    nisa_afisata: creator.nisa_afisata,
    oras: creator.oras,
  };
  const sponsorLaPozitie = (index: number): string | null => creator.clipuri[index]?.sponsorizat ?? null;

  const t = extrageTexte(texte, creator.id);
  if (t) {
    return {
      ...baza,
      bio: t.bio ?? creator.bio ?? null,
      clipuri: t.clipuri.map((c, i) => ({
        nr: c.nr,
        titlu: c.titlu,
        transcriere: c.transcriere ?? null,
        sponsorizat: sponsorLaPozitie(i),
      })),
      comentarii: t.comentarii.map((c) => ({ nr: c.nr, text: c.text })),
      presa: t.presa.map((p) => ({ publicatie: p.publicatie, data: p.data, titlu: p.titlu, rezumat: p.rezumat })),
    };
  }

  return {
    ...baza,
    bio: creator.bio ?? null,
    clipuri: creator.clipuri.map((c, i) => ({
      nr: i + 1,
      titlu: c.descriere,
      transcriere: null,
      sponsorizat: c.sponsorizat ?? null,
    })),
    comentarii: [],
    presa: [],
  };
}

/** Toate textele din intrare, pentru `citatExista`. */
export function surseText(intrare: IntrareAnaliza): string[] {
  const surse: string[] = [];
  if (intrare.bio) surse.push(intrare.bio);
  for (const c of intrare.clipuri) {
    surse.push(c.titlu);
    if (c.transcriere) surse.push(c.transcriere);
  }
  for (const c of intrare.comentarii) surse.push(c.text);
  for (const p of intrare.presa) {
    surse.push(p.titlu);
    surse.push(p.rezumat);
  }
  return surse;
}
