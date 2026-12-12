// Ecranul 4 · Top 5.
// Implicit rulează motorul real pe brandul-demo Ecou Fest (brand-03); dacă utilizatorul vine din ecranul 3
// cu o amprentă corectată în sessionStorage, PotrivireClient apelează POST /api/match cu ea.

import { PotrivireClient } from "@/components/top5/PotrivireClient";
import { ECOU_FEST } from "@/lib/engine/fixtures/brand-03";
import { potrivire } from "@/lib/engine/potrivire";
import { CREATORI } from "@/lib/engine/sursa-creatori";

export const metadata = { title: "Top 5 · OVRlap" };

export default function Potrivire() {
  const rezultat = potrivire(ECOU_FEST, CREATORI);
  return <PotrivireClient brandInitial={ECOU_FEST} rezultatInitial={rezultat} />;
}
