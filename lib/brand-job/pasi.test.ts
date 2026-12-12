import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { cereJson, EroarePas, type ClientAi } from "./pasi";

const Schema = z.object({ ok: z.boolean() });
type Raspuns = { content: Array<{ type: string; text?: string }> };

const bun = async (): Promise<Raspuns> => ({ content: [{ type: "text", text: '{"ok":true}' }] });
const invalid = async (): Promise<Raspuns> => ({ content: [{ type: "text", text: "nu e json" }] });
const pica = async (): Promise<Raspuns> => {
  throw Object.assign(new Error("Overloaded"), { status: 529 });
};

function client(raspunsuri: Array<() => Promise<Raspuns>>) {
  let i = 0;
  const create = vi.fn(async () => raspunsuri[Math.min(i++, raspunsuri.length - 1)]());
  return { client: { messages: { create } } as ClientAi, create };
}

const SISTEM = "[test] Răspunde cu JSON.";

describe("cereJson: reîncercări", () => {
  beforeEach(() => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("două erori ale AI-ului, apoi răspuns bun: pasul reușește la a treia încercare", async () => {
    const { client: c, create } = client([pica, pica, bun]);
    const laReincerc = vi.fn();
    const r = await cereJson(Schema, SISTEM, "p", { client: c, pauzaMs: 0, laReincerc });
    expect(r).toEqual({ ok: true });
    expect(create).toHaveBeenCalledTimes(3);
    expect(laReincerc).toHaveBeenCalledTimes(1);
  });

  it("trei erori ale AI-ului: aruncă EroarePas cu motivul real (codul HTTP)", async () => {
    const { client: c, create } = client([pica]);
    const p = cereJson(Schema, SISTEM, "p", { client: c, pauzaMs: 0 });
    await expect(p).rejects.toBeInstanceOf(EroarePas);
    await expect(p).rejects.toThrow(/HTTP 529/);
    expect(create).toHaveBeenCalledTimes(3);
  });

  it("JSON invalid de două ori: se oprește după două încercări, ca înainte", async () => {
    const { client: c, create } = client([invalid]);
    await expect(cereJson(Schema, SISTEM, "p", { client: c, pauzaMs: 0 })).rejects.toBeInstanceOf(EroarePas);
    expect(create).toHaveBeenCalledTimes(2);
  });

  it("fiecare încercare picată ajunge în jurnal, fără chei", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const cuCheie = async (): Promise<Raspuns> => {
      throw new Error("auth sk-ant-abc123XYZ invalid");
    };
    const { client: c } = client([cuCheie, bun]);
    await cereJson(Schema, SISTEM, "p", { client: c, pauzaMs: 0 });
    const linii = warn.mock.calls.map((a) => String(a[0]));
    expect(linii.some((l) => l.includes("[ai] test"))).toBe(true);
    expect(linii.join(" ")).not.toMatch(/sk-ant/);
  });
});
