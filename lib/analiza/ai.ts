// Clientul AI al analizei: apeluri cu timeout, o reîncercare, limită globală de apeluri simultane.
// Cheia vine doar din ANTHROPIC_API_KEY și nu apare în loguri sau în mesajele de eroare.
import Anthropic from '@anthropic-ai/sdk';
import type { z } from 'zod';

export type CodEroare = 'timeout' | 'json_invalid' | 'api' | 'lipsa_cheie' | 'lipsa_model';

export class EroarePas extends Error {
  readonly cod: CodEroare;
  constructor(cod: CodEroare, mesaj?: string) {
    super(mesaj ?? cod);
    this.name = 'EroarePas';
    this.cod = cod;
  }
}

// ---------- Interfața minimă a clientului (injectabilă în teste) ----------

export interface CerereMesaj {
  model: string;
  max_tokens: number;
  temperature: number;
  system: string;
  messages: { role: 'user'; content: string }[];
}

export interface RaspunsMesaj {
  content: { type: string; text?: string }[];
}

export interface ClientAi {
  messages: {
    create(cerere: CerereMesaj, optiuni?: { signal?: AbortSignal }): Promise<RaspunsMesaj>;
  };
}

type Env = Record<string, string | undefined>;

export function creeazaClientAnthropic(env: Env = process.env): ClientAi {
  const apiKey = env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new EroarePas('lipsa_cheie');
  return new Anthropic({ apiKey, maxRetries: 0 }) as unknown as ClientAi;
}

let clientCache: ClientAi | null = null;
function clientImplicit(): ClientAi {
  clientCache ??= creeazaClientAnthropic();
  return clientCache;
}

// ---------- Modelele (din mediu, fără valori în cod) ----------

export interface ModeleAi {
  rapid: string | null;
  bun: string | null;
  mare: string | null;
}

/**
 * AI_MODEL_RAPID, AI_MODEL_BUN, AI_MODEL_MARE. Dacă o variabilă lipsește, pasul folosește
 * AI_MODEL_BUN, apoi AI_MODEL_RAPID. Dacă lipsesc toate, rolul e null și pasul eșuează cu lipsa_model.
 */
export function modeleDinEnv(env: Env = process.env): ModeleAi {
  const ia = (v: string | undefined) => (v && v.trim() ? v.trim() : null);
  const rapid = ia(env.AI_MODEL_RAPID);
  const bun = ia(env.AI_MODEL_BUN);
  const mare = ia(env.AI_MODEL_MARE);
  const rezerva = bun ?? rapid;
  return { rapid: rapid ?? rezerva, bun: bun ?? rapid, mare: mare ?? rezerva };
}

// ---------- Semafor (limită de apeluri simultane) ----------

export interface Semafor {
  ruleaza<T>(f: () => Promise<T>): Promise<T>;
}

export function creeazaSemafor(max: number): Semafor {
  let libere = Math.max(1, Math.floor(max) || 1);
  const coada: (() => void)[] = [];
  const ia = (): Promise<void> => {
    if (libere > 0) {
      libere -= 1;
      return Promise.resolve();
    }
    return new Promise<void>((r) => {
      coada.push(r);
    });
  };
  const elibereaza = () => {
    const urmatorul = coada.shift();
    if (urmatorul) urmatorul();
    else libere += 1;
  };
  return {
    async ruleaza<T>(f: () => Promise<T>): Promise<T> {
      await ia();
      try {
        return await f();
      } finally {
        elibereaza();
      }
    },
  };
}

let semaforCache: Semafor | null = null;
/** Semaforul global al procesului; mărimea din AI_CONCURENTA (implicit 3). */
export function semaforGlobal(): Semafor {
  if (!semaforCache) {
    const n = Number.parseInt(process.env.AI_CONCURENTA ?? '', 10);
    semaforCache = creeazaSemafor(Number.isFinite(n) && n >= 1 ? n : 3);
  }
  return semaforCache;
}

// ---------- cereJson ----------

export const TIMEOUT_IMPLICIT_MS = 25_000;
export const TEMPERATURA_IMPLICITA = 0.2;
const MAX_TOKENS_IMPLICIT = 4096;

export type MotivReincercare = 'timeout' | 'json_invalid';

export interface OptiuniCerere {
  model: string;
  client?: ClientAi;
  timeoutMs?: number;
  temperatura?: number;
  maxTokens?: number;
  semafor?: Semafor;
  /** Apelat o singură dată, înainte de a doua încercare. */
  laReincerc?: (motiv: MotivReincercare) => void | Promise<void>;
}

function extrageJson(text: string): unknown {
  const curat = text.replace(/```(?:json)?/gi, '');
  const inceput = curat.indexOf('{');
  const sfarsit = curat.lastIndexOf('}');
  if (inceput < 0 || sfarsit <= inceput) throw new EroarePas('json_invalid');
  try {
    return JSON.parse(curat.slice(inceput, sfarsit + 1));
  } catch {
    throw new EroarePas('json_invalid');
  }
}

async function incearca<T>(
  client: ClientAi,
  schema: z.ZodType<T>,
  sistem: string,
  prompt: string,
  opt: OptiuniCerere,
): Promise<T> {
  const controler = new AbortController();
  const timeoutMs = opt.timeoutMs ?? TIMEOUT_IMPLICIT_MS;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, respinge) => {
    timer = setTimeout(() => {
      controler.abort();
      respinge(new EroarePas('timeout'));
    }, timeoutMs);
  });

  let raspuns: RaspunsMesaj;
  try {
    raspuns = await Promise.race([
      client.messages.create(
        {
          model: opt.model,
          max_tokens: opt.maxTokens ?? MAX_TOKENS_IMPLICIT,
          temperature: opt.temperatura ?? TEMPERATURA_IMPLICITA,
          system: sistem,
          messages: [{ role: 'user', content: prompt }],
        },
        { signal: controler.signal },
      ),
      timeout,
    ]);
  } catch (e) {
    if (e instanceof EroarePas) throw e;
    // Fără mesajul original: nu vrem detalii de cerere în loguri.
    throw new EroarePas('api', 'eroare_api');
  } finally {
    clearTimeout(timer);
  }

  const text = raspuns.content
    .filter((b) => b.type === 'text' && typeof b.text === 'string')
    .map((b) => b.text as string)
    .join('');
  const valid = schema.safeParse(extrageJson(text));
  if (!valid.success) throw new EroarePas('json_invalid');
  return valid.data;
}

/**
 * Cere doar JSON, îl extrage și îl validează cu schema. La timeout sau JSON invalid reîncearcă o dată
 * (apelând laReincerc), apoi aruncă EroarePas. Fiecare încercare trece prin semafor.
 */
export async function cereJson<T>(
  schema: z.ZodType<T>,
  sistem: string,
  prompt: string,
  opt: OptiuniCerere,
): Promise<T> {
  const client = opt.client ?? clientImplicit();
  const semafor = opt.semafor ?? semaforGlobal();
  let ultima: EroarePas | null = null;
  for (let incercare = 1; incercare <= 2; incercare++) {
    try {
      return await semafor.ruleaza(() => incearca(client, schema, sistem, prompt, opt));
    } catch (e) {
      if (!(e instanceof EroarePas)) throw new EroarePas('api', 'eroare_api');
      if (e.cod !== 'timeout' && e.cod !== 'json_invalid') throw e;
      ultima = e;
      if (incercare === 1) await opt.laReincerc?.(e.cod);
    }
  }
  throw ultima ?? new EroarePas('api', 'eroare_api');
}
