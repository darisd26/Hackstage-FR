// Ecranul 4 pe mock (Ecou Fest). La integrare, datele vin din /api/match în locul mockurilor.

import { EcranTop5 } from "@/components/top5/EcranTop5";
import mockBrand from "@/data/mock-brand.json";
import mockMatch from "@/data/mock-match.json";
import type { AmprentaBrand, RezultatPotrivire } from "@/lib/types";

export const metadata = { title: "Top 5 · OVRlap" };

export default function Potrivire() {
  return <EcranTop5 brand={mockBrand as AmprentaBrand} rezultat={mockMatch as RezultatPotrivire} />;
}
