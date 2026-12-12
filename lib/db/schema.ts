// Schema Drizzle pentru OVRlap. Numele sunt în română, fără diacritice.
// Tipurile din JSONB vin din lib/types.ts (contractul, anexe/18); aici nu se modifică.
import {
  bigserial,
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import type { EvenimentProgres, RezultatPotrivire, StareJob } from "../types";

const momentul = (nume: string) => timestamp(nume, { withTimezone: true });

// 1. Joburi: munca din worker (brand și analiza unui creator).
export const joburi = pgTable(
  "joburi",
  {
    id: text("id").primaryKey(),
    tip_job: text("tip_job").$type<EvenimentProgres["tip_job"]>().notNull(),
    creator_id: text("creator_id"),
    brand_id: text("brand_id"),
    stare: text("stare").$type<StareJob>().notNull().default("in_coada"),
    incercari: integer("incercari").notNull().default(0),
    eroare: text("eroare"),
    creat_la: momentul("creat_la").notNull().defaultNow(),
    inceput_la: momentul("inceput_la"),
    terminat_la: momentul("terminat_la"),
  },
  (t) => [index("joburi_stare_creat_la_idx").on(t.stare, t.creat_la)],
);

// 2. Evenimentele de progres ale unui job (sursa pentru SSE).
export const evenimenteJob = pgTable(
  "evenimente_job",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    job_id: text("job_id")
      .notNull()
      .references(() => joburi.id, { onDelete: "cascade" }),
    date: jsonb("date").$type<EvenimentProgres>().notNull(),
    creat_la: momentul("creat_la").notNull().defaultNow(),
  },
  (t) => [index("evenimente_job_job_id_id_idx").on(t.job_id, t.id)],
);

// 3. Branduri (forma din anexe/25; tip generic deocamdată).
export const branduri = pgTable("branduri", {
  id: text("id").primaryKey(),
  nume: text("nume").notNull(),
  date: jsonb("date").$type<Record<string, unknown>>().notNull(),
  creat_la: momentul("creat_la").notNull().defaultNow(),
  actualizat_la: momentul("actualizat_la").notNull().defaultNow(),
});

// 4. Creatori (c01..c35; live doar pentru c31..c35).
export const creatori = pgTable("creatori", {
  id: text("id").primaryKey(),
  handle: text("handle").notNull().unique(),
  nisa: text("nisa").notNull(),
  live: boolean("live").notNull().default(false),
  date: jsonb("date").$type<Record<string, unknown>>().notNull(),
  actualizat_la: momentul("actualizat_la").notNull().defaultNow(),
});

// 5. Raportul de analiză al unui creator (un singur rând per creator).
export const rapoarte = pgTable("rapoarte", {
  id: serial("id").primaryKey(),
  creator_id: text("creator_id")
    .notNull()
    .unique()
    .references(() => creatori.id, { onDelete: "cascade" }),
  job_id: text("job_id").references(() => joburi.id, { onDelete: "set null" }),
  date: jsonb("date").$type<Record<string, unknown>>().notNull(),
  generat_cu_ai: boolean("generat_cu_ai").notNull().default(true),
  creat_la: momentul("creat_la").notNull().defaultNow(),
});

// 6. Rezultatele de potrivire ale unui brand.
export const potriviri = pgTable(
  "potriviri",
  {
    id: serial("id").primaryKey(),
    brand_id: text("brand_id")
      .notNull()
      .references(() => branduri.id, { onDelete: "cascade" }),
    date: jsonb("date").$type<RezultatPotrivire>().notNull(),
    creat_la: momentul("creat_la").notNull().defaultNow(),
  },
  (t) => [index("potriviri_brand_id_idx").on(t.brand_id)],
);

// Tipurile rândurilor.
export type Job = typeof joburi.$inferSelect;
export type JobNou = typeof joburi.$inferInsert;
export type EvenimentJobRand = typeof evenimenteJob.$inferSelect;
export type EvenimentJobNou = typeof evenimenteJob.$inferInsert;
export type BrandRand = typeof branduri.$inferSelect;
export type BrandNou = typeof branduri.$inferInsert;
export type CreatorRand = typeof creatori.$inferSelect;
export type CreatorNou = typeof creatori.$inferInsert;
export type Raport = typeof rapoarte.$inferSelect;
export type RaportNou = typeof rapoarte.$inferInsert;
export type Potrivire = typeof potriviri.$inferSelect;
export type PotrivireNoua = typeof potriviri.$inferInsert;
