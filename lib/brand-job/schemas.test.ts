import { describe, expect, it } from "vitest";
import { LiniiRosiiSchema, PublicSchema, ValoriSchema } from "./schemas";

const ton = { umor: 0.5, seriozitate: 0.2, energie: 0.9, eleganta: 0.3, autenticitate: 0.8, controversa: 0.1 };

describe("scheme", () => {
  it("valori: accepta lista fixa si respinge o valoare din afara ei", () => {
    expect(ValoriSchema.safeParse({ valori: ["umor", "energie", "sport"], ton }).success).toBe(true);
    expect(ValoriSchema.safeParse({ valori: ["umor", "energie", "culoare"], ton }).success).toBe(false);
  });
  it("valori: 3-8 valori si ton 0-1", () => {
    expect(ValoriSchema.safeParse({ valori: ["umor", "energie"], ton }).success).toBe(false);
    expect(ValoriSchema.safeParse({ valori: ["umor", "energie", "sport"], ton: { ...ton, umor: 1.5 } }).success).toBe(false);
  });
  it("public: respinge procente care nu insumeaza 100", () => {
    const gen = { B: 50, F: 50 };
    const ok = { "13-17": 0, "18-24": 75, "25-34": 25, "35-44": 0, "45+": 0 };
    expect(PublicSchema.safeParse({ varsta: ok, gen, orase: ["Cluj"] }).success).toBe(true);
    expect(PublicSchema.safeParse({ varsta: { ...ok, "18-24": 60 }, gen, orase: [] }).success).toBe(false);
    expect(PublicSchema.safeParse({ varsta: ok, gen: { B: 70, F: 70 }, orase: [] }).success).toBe(false);
    expect(PublicSchema.safeParse({ varsta: null, gen: null, orase: [] }).success).toBe(true);
  });
  it("linii rosii: doar din lista de subiecte sensibile", () => {
    expect(LiniiRosiiSchema.safeParse({ linii_rosii: ["pariuri"], competitori: [] }).success).toBe(true);
    expect(LiniiRosiiSchema.safeParse({ linii_rosii: ["fotbal"], competitori: [] }).success).toBe(false);
  });
});
