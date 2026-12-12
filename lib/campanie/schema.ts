// Schema răspunsului P4 (conceptul de campanie, ecranul 6): exact 3 concepte, fiecare cu exact 4 cadre.
import { z } from "zod";

const text = (max: number) => z.string().trim().min(1).max(max);

export const ConceptSchema = z.object({
  titlu: text(120),
  /** ex. „vlog din culise”, „skit”, „tutorial” */
  format: text(80),
  hook_2_secunde: text(300),
  scenariu_4_cadre: z.array(text(400)).length(4),
  cta: text(240),
  hashtaguri: z.array(text(60)).min(1).max(8),
  /** descriere generică, fără piese sau artiști reali */
  sunet: text(200),
  de_ce_merge: text(400),
});

export const RaspunsCampanieSchema = z.object({
  concepte: z.array(ConceptSchema).length(3),
  cand_sa_posteze: text(300),
  kpi: z.array(text(120)).min(1).max(6),
});

export type ConceptAi = z.infer<typeof ConceptSchema>;
export type RaspunsCampanieAi = z.infer<typeof RaspunsCampanieSchema>;
