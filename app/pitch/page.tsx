import type { Metadata } from "next";
import { ECOU_FEST } from "@/lib/engine/fixtures/brand-03";
import { simuleazaBuget } from "@/lib/engine/simulator";
import { CREATORI } from "@/lib/engine/sursa-creatori";
import { Slideuri, type CifreDemo } from "./Slideuri";

export const metadata: Metadata = { title: "Pitch · OVRlap" };

type Props = {
  searchParams: Promise<{ s?: string }>;
};

/** Bugetul din exemplul de pe slide-ul „Același buget”: același ca în calculatorul de pe prima pagină. */
const BUGET_EXEMPLU_EUR = 8000;

export default async function PaginaPitch({ searchParams }: Props) {
  const { s } = await searchParams;
  const start = Number.parseInt(s ?? "1", 10);

  // de înlocuit cu domeniul real
  const demoUrl = process.env.NEXT_PUBLIC_DEMO_URL || "ovrlap.ro";

  // Cifrele din demo vin din motor, nu sunt scrise de mână: Ecou Fest, doar TikTok, 8.000 €.
  const sim = simuleazaBuget(
    { ...ECOU_FEST, platforme: ["tiktok"], platforma_principala: "tiktok" },
    CREATORI,
    BUGET_EXEMPLU_EUR,
  );
  const cifre: CifreDemo = {
    buget_eur: BUGET_EXEMPLU_EUR,
    nume_brand: ECOU_FEST.nume,
    cost_ovrlap_eur: sim.ovrlap.cost_1000_public_eur,
    cost_naiv_eur: sim.naiv.cost_1000_public_eur,
    economie_procent: sim.delta.economie_cost_public_procent,
    bani_risc_eur: sim.naiv.bani_pe_risc_eur,
    numar_risc: sim.naiv.numar_risc,
    public_ovrlap: sim.ovrlap.vizualizari_public,
    public_naiv: sim.naiv.vizualizari_public,
  };

  return <Slideuri start={Number.isFinite(start) ? start : 1} demoUrl={demoUrl} cifre={cifre} />;
}
