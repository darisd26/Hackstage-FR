// Textul conceptelor pentru clipboard (butonul „Copiază conceptul”). Funcție pură, ca să se poată testa.
import type { ConceptCampanie } from "@/lib/types";

export function textConcepte(c: ConceptCampanie, titlu: string): string {
  const blocuri = c.concepte.map((k, i) =>
    [
      `Concept ${i + 1}: ${k.titlu} (${k.format})`,
      `Hook, primele 2 secunde: ${k.hook_2_secunde}`,
      ...k.scenariu_4_cadre.map((cadru, j) => `Cadrul ${j + 1}: ${cadru.replace(/^Cadru \d+:\s*/i, "")}`),
      `CTA: ${k.cta}`,
      `Hashtaguri: ${k.hashtaguri.join(" ")}`,
      `Sunet: ${k.sunet}`,
      `De ce merge: ${k.de_ce_merge}`,
    ].join("\n"),
  );
  return [
    titlu,
    "",
    blocuri.join("\n\n"),
    "",
    `Când să postezi: ${c.cand_sa_posteze}`,
    `KPI: ${c.kpi.join(", ")}`,
    "",
    "Generat cu AI.",
  ].join("\n");
}
