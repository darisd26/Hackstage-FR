// Schemele de validare (zod) pentru răspunsurile AI din jobul de brand.
import { z } from "zod";
import { SUBIECTE_SENSIBILE, VALORI } from "@/lib/types";

const valoare = z.enum(VALORI);
const subiect = z.enum(SUBIECTE_SENSIBILE);
const procent = z.number().min(0).max(100);
const nota = z.number().min(0).max(1);

const sumaOk = (v: Record<string, number>) => {
  const s = Object.values(v).reduce((a, b) => a + b, 0);
  return Math.abs(s - 100) <= 1;
};

/** Răspunsul AI la citirea site-ului. Ce nu scrie în text rămâne null. */
export const CitireSiteSchema = z.object({
  nume_brand: z.string().nullable(),
  industrie: z.string().nullable(),
  ce_vinde: z.string().nullable(),
  produs: z.string().nullable(),
  pret: z.string().nullable(),
  public_probabil: z.string().nullable(),
  orase: z.array(z.string()),
  valori: z.array(valoare).max(8),
  ton_texte: z.string().nullable(),
  competitori_mentionati: z.array(z.string()),
  citate: z.array(z.string()).max(6),
});
export type CitireSiteAi = z.infer<typeof CitireSiteSchema>;

/** Pasul „public”: vârsta pe grupe (suma 100 ± 1), gen B/F (suma 100 ± 1), orașe. Null = nu scrie în text. */
export const PublicSchema = z.object({
  varsta: z
    .object({ "13-17": procent, "18-24": procent, "25-34": procent, "35-44": procent, "45+": procent })
    .refine(sumaOk, { message: "procentele de vârstă trebuie să însumeze 100 (±1)" })
    .nullable(),
  gen: z
    .object({ B: procent, F: procent })
    .refine(sumaOk, { message: "procentele de gen trebuie să însumeze 100 (±1)" })
    .nullable(),
  orase: z.array(z.string()),
});
export type PublicAi = z.infer<typeof PublicSchema>;

/** Pasul „valori”: 3–8 valori DOAR din lista fixă, plus tonul pe cele 6 axe (0–1). */
export const ValoriSchema = z.object({
  valori: z.array(valoare).min(3).max(8),
  ton: z.object({
    umor: nota,
    seriozitate: nota,
    energie: nota,
    eleganta: nota,
    autenticitate: nota,
    controversa: nota,
  }),
});
export type ValoriAi = z.infer<typeof ValoriSchema>;

/** Pasul „linii_rosii”: DOAR din lista fixă de subiecte sensibile, plus competitori. */
export const LiniiRosiiSchema = z.object({
  linii_rosii: z.array(subiect),
  competitori: z.array(z.string()),
});
export type LiniiRosiiAi = z.infer<typeof LiniiRosiiSchema>;
