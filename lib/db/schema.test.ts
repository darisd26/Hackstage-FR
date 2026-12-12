import { getTableConfig } from "drizzle-orm/pg-core";
import { describe, expect, it } from "vitest";
import { branduri, creatori, evenimenteJob, joburi, potriviri, rapoarte } from "./schema";

const numeColoane = (t: Parameters<typeof getTableConfig>[0]) =>
  getTableConfig(t).columns.map((c) => c.name);

describe("schema", () => {
  it("are numele SQL cerute", () => {
    expect(getTableConfig(joburi).name).toBe("joburi");
    expect(getTableConfig(evenimenteJob).name).toBe("evenimente_job");
    expect(getTableConfig(branduri).name).toBe("branduri");
    expect(getTableConfig(creatori).name).toBe("creatori");
    expect(getTableConfig(rapoarte).name).toBe("rapoarte");
    expect(getTableConfig(potriviri).name).toBe("potriviri");
  });

  it("joburi are coloanele așteptate și indexul (stare, creat_la)", () => {
    expect(numeColoane(joburi)).toEqual([
      "id",
      "tip_job",
      "creator_id",
      "brand_id",
      "stare",
      "incercari",
      "eroare",
      "creat_la",
      "inceput_la",
      "terminat_la",
    ]);
    const idx = getTableConfig(joburi).indexes[0].config;
    expect(idx.columns.map((c) => (c as { name: string }).name)).toEqual(["stare", "creat_la"]);
  });

  it("cheile străine au regulile on delete cerute", () => {
    const reguli = (t: Parameters<typeof getTableConfig>[0]) =>
      getTableConfig(t).foreignKeys.map((fk) => {
        const r = fk.reference();
        return `${r.columns[0].name}->${getTableConfig(r.foreignTable).name}.${r.foreignColumns[0].name}:${fk.onDelete}`;
      });
    expect(reguli(evenimenteJob)).toEqual(["job_id->joburi.id:cascade"]);
    expect(reguli(rapoarte).sort()).toEqual([
      "creator_id->creatori.id:cascade",
      "job_id->joburi.id:set null",
    ]);
    expect(reguli(potriviri)).toEqual(["brand_id->branduri.id:cascade"]);
  });

  it("are indecșii (job_id, id) și brand_id", () => {
    expect(getTableConfig(evenimenteJob).indexes).toHaveLength(1);
    expect(getTableConfig(potriviri).indexes).toHaveLength(1);
  });
});
