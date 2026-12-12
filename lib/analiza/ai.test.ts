import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { EroarePas, cereJson, creeazaSemafor, modeleDinEnv, type ClientAi } from './ai';

const schema = z.object({ a: z.number() });
const text = (t: string) => ({ content: [{ type: 'text', text: t }] });

function clientCu(raspunsuri: (n: number) => Promise<{ content: { type: string; text?: string }[] }>) {
  let apeluri = 0;
  const client: ClientAi = { messages: { create: async () => raspunsuri(++apeluri) } };
  return { client, nrApeluri: () => apeluri };
}

describe('cereJson', () => {
  it('extrage JSON-ul și din blocuri de cod', async () => {
    const { client } = clientCu(async () => text('Iată:\n```json\n{"a": 2}\n```'));
    const r = await cereJson(schema, 's', 'p', { model: 'm', client, semafor: creeazaSemafor(3) });
    expect(r).toEqual({ a: 2 });
  });

  it('JSON invalid la prima încercare: reîncearcă o dată și apelează laReincerc', async () => {
    const { client, nrApeluri } = clientCu(async (n) => text(n === 1 ? 'nu e json' : '{"a": 5}'));
    const motive: string[] = [];
    const r = await cereJson(schema, 's', 'p', {
      model: 'm',
      client,
      semafor: creeazaSemafor(3),
      laReincerc: (m) => {
        motive.push(m);
      },
    });
    expect(r).toEqual({ a: 5 });
    expect(nrApeluri()).toBe(2);
    expect(motive).toEqual(['json_invalid']);
  });

  it('timeout de două ori: aruncă EroarePas timeout, cu o singură reîncercare', async () => {
    const { client, nrApeluri } = clientCu(() => new Promise(() => {}));
    let reincercari = 0;
    await expect(
      cereJson(schema, 's', 'p', {
        model: 'm',
        client,
        timeoutMs: 15,
        semafor: creeazaSemafor(3),
        laReincerc: () => {
          reincercari += 1;
        },
      }),
    ).rejects.toMatchObject({ name: 'EroarePas', cod: 'timeout' });
    expect(nrApeluri()).toBe(2);
    expect(reincercari).toBe(1);
  });

  it('schema nerespectată de două ori: json_invalid', async () => {
    const { client, nrApeluri } = clientCu(async () => text('{"a": "nu-i număr"}'));
    await expect(
      cereJson(schema, 's', 'p', { model: 'm', client, semafor: creeazaSemafor(3) }),
    ).rejects.toMatchObject({ cod: 'json_invalid' });
    expect(nrApeluri()).toBe(2);
  });

  it('eroarea API nu se reîncearcă și nu scoate mesajul original', async () => {
    const { client, nrApeluri } = clientCu(async () => {
      throw new Error('detalii-secrete-123');
    });
    const e = await cereJson(schema, 's', 'p', { model: 'm', client, semafor: creeazaSemafor(3) }).catch(
      (x: unknown) => x,
    );
    expect(e).toBeInstanceOf(EroarePas);
    expect((e as EroarePas).cod).toBe('api');
    expect((e as EroarePas).message).not.toContain('secrete');
    expect(nrApeluri()).toBe(1);
  });
});

describe('creeazaSemafor', () => {
  it('nu lasă mai mult de max apeluri simultane', async () => {
    const semafor = creeazaSemafor(2);
    let acum = 0;
    let maxim = 0;
    await Promise.all(
      Array.from({ length: 6 }, () =>
        semafor.ruleaza(async () => {
          acum += 1;
          maxim = Math.max(maxim, acum);
          await new Promise((r) => setTimeout(r, 5));
          acum -= 1;
        }),
      ),
    );
    expect(maxim).toBe(2);
  });
});

describe('modeleDinEnv', () => {
  it('folosește variabila fiecărui rol când există', () => {
    expect(modeleDinEnv({ AI_MODEL_RAPID: 'r', AI_MODEL_BUN: 'b', AI_MODEL_MARE: 'm' })).toEqual({
      rapid: 'r',
      bun: 'b',
      mare: 'm',
    });
  });
  it('rolul lipsă cade pe BUN, apoi pe RAPID', () => {
    expect(modeleDinEnv({ AI_MODEL_BUN: 'b' })).toEqual({ rapid: 'b', bun: 'b', mare: 'b' });
    expect(modeleDinEnv({ AI_MODEL_RAPID: 'r' })).toEqual({ rapid: 'r', bun: 'r', mare: 'r' });
  });
  it('fără nicio variabilă: null', () => {
    expect(modeleDinEnv({})).toEqual({ rapid: null, bun: null, mare: null });
  });
});
