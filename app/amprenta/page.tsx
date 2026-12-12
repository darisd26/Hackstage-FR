// Ecranul 3 · Amprenta brandului. Exemple: /amprenta?brand=brand-03 · /amprenta?url=https://… · /amprenta?custom=1
import { redirect } from "next/navigation";
import { EcranAmprenta } from "@/components/intrare/EcranAmprenta";

export const metadata = { title: "Amprenta brandului · OVRlap" };

type Params = Promise<Record<string, string | string[] | undefined>>;
const unu = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? null;

export default async function Amprenta({ searchParams }: { searchParams: Params }) {
  const sp = await searchParams;
  const brand = unu(sp.brand);
  const url = unu(sp.url);
  const custom = unu(sp.custom) === "1";
  if (!brand && !url && !custom) redirect("/brief");
  // key: la alt brand sau alt URL, ecranul pornește de la zero
  return <EcranAmprenta key={brand ?? url ?? "custom"} brandId={brand} url={brand ? null : url} custom={custom} />;
}
