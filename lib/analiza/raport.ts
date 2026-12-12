// Raportul de analiză al unui creator: schemele zod (răspunsurile AI-ului și raportul final),
// tipul RaportAnaliza și asamblarea lui din cod. Citatele care nu apar în texte se elimină aici.
import { z } from 'zod';
import type { AmprentaCreator, SubiectGasit } from '../engine/intrari';
import { SUBIECTE_SENSIBILE, VALORI } from '../types';
import { EroarePas } from './ai';
import {
  PRAG_TOXIC,
  citatExista,
  pesteToxic,
  procenteComentarii,
  type EtichetaComentariu,
  type IntrareAnaliza,
} from './calcule';

// ---------- Liste fixe ----------

export const ETICHETE_COMENTARIU = ['gen', 'poz', 'intre', 'crit', 'tox'] as const;
export const MOTIVATORI = ['statut', 'economie', 'distractie', 'siguranta', 'apartenenta', 'curiozitate'] as const;
export const FORMATE_CLIP = [
  'skit',
  'POV',
  'tutorial',
  'review',
  'vlog',
  'trend pe sunet',
  'vorbit la cameră',
  'live/scenă',
] as const;
export const TIPURI_HOOK = ['intrebare', 'soc', 'promisiune', 'umor', 'poveste'] as const;
export const TIPURI_INTEGRARE = ['naturala', 'fortata', 'mentiune'] as const;
export const TIPURI_RISC = [
  'reclama_nemarcata',
  'afirmatie_medicala',
  'schema_financiara',
  'comentarii_toxice',
  'controversa',
  'alt_risc',
] as const;
export const GRAVITATI = ['mare', 'medie', 'istoric'] as const;

// ---------- Bucăți comune ----------

const Sursa = z
  .string()
  .refine((s) => s === 'comentarii' || s.startsWith('presa:') || /^clip:[0-9]+$/.test(s), 'sursa_invalida');

const Clamp01 = z.number().transform((n) => Math.min(1, Math.max(0, Math.round(n * 100) / 100)));

const TonAi = z.object({
  umor: Clamp01,
  seriozitate: Clamp01,
  energie: Clamp01,
  eleganta: Clamp01,
  autenticitate: Clamp01,
  controversa: Clamp01,
});

const Ton01 = z.object({
  umor: z.number().min(0).max(1),
  seriozitate: z.number().min(0).max(1),
  energie: z.number().min(0).max(1),
  eleganta: z.number().min(0).max(1),
  autenticitate: z.number().min(0).max(1),
  controversa: z.number().min(0).max(1),
});

const Motivatori = z.object({
  statut: z.number(),
  economie: z.number(),
  distractie: z.number(),
  siguranta: z.number(),
  apartenenta: z.number(),
  curiozitate: z.number(),
});

const SubiectSchema = z.object({ subiect: z.enum(SUBIECTE_SENSIBILE), citat: z.string() });
const EticheteClipSchema = z.object({
  nr: z.number().int(),
  format: z.enum(FORMATE_CLIP),
  tema: z.string(),
  hook: z.object({ tip: z.enum(TIPURI_HOOK), nota: z.number().int().min(1).max(5) }),
  integrare: z.enum(TIPURI_INTEGRARE).nullable(),
});
const RiscSchema = z.object({
  tip: z.enum(TIPURI_RISC),
  gravitate: z.enum(GRAVITATI),
  text: z.string(),
  citat: z.string(),
  sursa: Sursa,
});
const SemnBunSchema = z.object({ text: z.string(), citat: z.string(), sursa: Sursa });
const EticheteComentSchema = z.object({ nr: z.number().int(), eticheta: z.enum(ETICHETE_COMENTARIU) });

// ---------- Răspunsurile AI-ului, pe pași ----------

export const RezPublicSchema = z.object({ descriere: z.string().min(1), motivatori: Motivatori });

export const RezValoriSchema = z.object({
  valori: z
    .array(z.enum(VALORI))
    .min(5)
    .max(8)
    .refine((a) => new Set(a).size === a.length, 'valori_duplicate'),
  ton: TonAi,
  rezumat: z.string().min(1),
});

export const RezLiniiSchema = z.object({
  subiecte: z.array(SubiectSchema),
  comentarii: z.array(EticheteComentSchema),
  clipuri: z.array(EticheteClipSchema),
});

export const RezInvestigatorSchema = z.object({
  riscuri: z.array(RiscSchema),
  semne_bune: z.array(SemnBunSchema),
  nimic_in_presa: z.boolean(),
});

export const RezVerificareSchema = z.object({ observatii: z.array(z.string()) });

export type RezPublic = z.infer<typeof RezPublicSchema>;
export type RezValori = z.infer<typeof RezValoriSchema>;
export type RezLinii = z.infer<typeof RezLiniiSchema>;
export type RezInvestigator = z.infer<typeof RezInvestigatorSchema>;
export type RezVerificare = z.infer<typeof RezVerificareSchema>;
export type EticheteClip = z.infer<typeof EticheteClipSchema>;

// ---------- Raportul final ----------

const PublicFinal = z
  .object({ descriere: z.string(), motivatori: Motivatori })
  .refine((p) => {
    const suma = Object.values(p.motivatori).reduce((a, b) => a + b, 0);
    return suma >= 99 && suma <= 101;
  }, 'motivatori_nu_fac_100');

/**
 * `amprenta`, `public` și `nimic_in_presa` sunt null când pasul lor a eșuat (raport parțial);
 * `pasi_esuati` spune care.
 */
export const RaportSchema = z.object({
  creator_id: z.string(),
  amprenta: z
    .object({
      valori: z.array(z.enum(VALORI)).min(5).max(8),
      ton: Ton01,
      subiecte: z.array(SubiectSchema),
      rezumat: z.string(),
    })
    .nullable(),
  public: PublicFinal.nullable(),
  etichete_clipuri: z.array(EticheteClipSchema),
  comentarii: z.object({
    etichete: z.array(EticheteComentSchema),
    procente: z.object({ gen: z.number(), poz: z.number(), intre: z.number(), crit: z.number(), tox: z.number() }),
  }),
  riscuri: z.array(RiscSchema),
  semne_bune: z.array(SemnBunSchema),
  nimic_in_presa: z.boolean().nullable(),
  verificare_finala: z.object({ facuta: z.boolean(), observatii: z.array(z.string()) }),
  pasi_esuati: z.array(z.string()),
  modele: z.record(z.string(), z.string()),
  generat_cu_ai: z.literal(true),
});

export type RaportAnaliza = z.infer<typeof RaportSchema>;

// Verificare la compilare: amprenta din raport are forma din lib/engine/intrari.ts.
type AmprentaPotrivita = RaportAnaliza['amprenta'] extends AmprentaCreator | null ? true : never;
export const amprentaPotrivita: AmprentaPotrivita = true;

// ---------- Ajutoare ----------

export function pluralizeaza(n: number, singular: string, plural: string): string {
  return `${n} ${n === 1 ? singular : plural}`;
}

/** Elimină elementele al căror citat nu apare în texte; întoarce și câte au fost scoase. */
export function filtreazaCitate<T extends { citat: string }>(
  elemente: T[],
  surse: string[],
): { pastrate: T[]; scoase: number } {
  const pastrate = elemente.filter((e) => citatExista(e.citat, surse));
  return { pastrate, scoase: elemente.length - pastrate.length };
}

/** Aduce motivatorii la procente întregi care însumează exact 100 (metoda restului cel mai mare). */
export function normalizeazaMotivatori(m: RezPublic['motivatori']): RezPublic['motivatori'] {
  const brute = MOTIVATORI.map((k) => Math.max(0, m[k]));
  const total = brute.reduce((a, b) => a + b, 0);
  if (!(total > 0)) throw new EroarePas('json_invalid', 'motivatori_zero');
  const parti = brute.map((v) => (v * 100) / total);
  const baza = parti.map((p) => Math.floor(p));
  let ramas = 100 - baza.reduce((a, b) => a + b, 0);
  const ordine = parti
    .map((p, i) => ({ i, rest: p - Math.floor(p) }))
    .sort((a, b) => b.rest - a.rest || a.i - b.i);
  for (const { i } of ordine) {
    if (ramas <= 0) break;
    baza[i] = (baza[i] ?? 0) + 1;
    ramas -= 1;
  }
  return {
    statut: baza[0] ?? 0,
    economie: baza[1] ?? 0,
    distractie: baza[2] ?? 0,
    siguranta: baza[3] ?? 0,
    apartenenta: baza[4] ?? 0,
    curiozitate: baza[5] ?? 0,
  };
}

// ---------- Asamblarea ----------

export interface PieseRaport {
  public: { descriere: string; motivatori: RezPublic['motivatori'] } | null;
  valori: RezValori | null;
  linii: { subiecte: SubiectGasit[]; comentarii: RezLinii['comentarii']; clipuri: EticheteClip[] } | null;
  investigator: RezInvestigator | null;
  /** câte citate au fost scoase în pașii de dinainte */
  scoase: number;
  modele: Record<string, string>;
  pasi_esuati: string[];
}

/**
 * Asamblează raportul din bucățile pașilor. Procentele comentariilor le calculează codul;
 * riscul comentarii_toxice îl adaugă tot codul, când procentul de toxice depășește pragul.
 * verificare_finala.facuta rămâne false aici; o setează pasul de sinteză.
 */
export function asambleazaRaport(intrare: IntrareAnaliza, piese: PieseRaport): RaportAnaliza {
  const etichete = piese.linii?.comentarii ?? [];
  const procente: Record<EtichetaComentariu, number> = procenteComentarii(etichete.map((e) => e.eticheta));

  const riscuri: RaportAnaliza['riscuri'] = [...(piese.investigator?.riscuri ?? [])];
  if (etichete.length > 0 && pesteToxic(procente)) {
    const toxice = new Set(etichete.filter((e) => e.eticheta === 'tox').map((e) => e.nr));
    const exemplu = intrare.comentarii.find((c) => toxice.has(c.nr));
    riscuri.push({
      tip: 'comentarii_toxice',
      gravitate: 'medie',
      text: `${procente.tox}% dintre comentarii sunt toxice, peste pragul de ${PRAG_TOXIC}%.`,
      citat: exemplu?.text ?? '',
      sursa: 'comentarii',
    });
  }

  const observatii: string[] = [];
  if (piese.scoase > 0) {
    observatii.push(`${pluralizeaza(piese.scoase, 'citat scos', 'citate scoase')}: nu apar în textele analizate.`);
  }

  return {
    creator_id: intrare.creator_id,
    amprenta: piese.valori
      ? {
          valori: piese.valori.valori,
          ton: piese.valori.ton,
          subiecte: piese.linii?.subiecte ?? [],
          rezumat: piese.valori.rezumat,
        }
      : null,
    public: piese.public,
    etichete_clipuri: piese.linii?.clipuri ?? [],
    comentarii: { etichete, procente },
    riscuri,
    semne_bune: piese.investigator?.semne_bune ?? [],
    nimic_in_presa: piese.investigator ? piese.investigator.nimic_in_presa : null,
    verificare_finala: { facuta: false, observatii },
    pasi_esuati: piese.pasi_esuati,
    modele: piese.modele,
    generat_cu_ai: true,
  };
}
