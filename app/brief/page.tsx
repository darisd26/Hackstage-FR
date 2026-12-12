// Ecranul 2 · Firma și brief-ul. Exemplu: /brief?exemplu=brand-03
import { EcranBrief, type ExempluBrief } from "@/components/intrare/EcranBrief";
import { BRANDURI } from "@/data/branduri";

export const metadata = { title: "Firma și brief-ul · OVRlap" };

type Params = Promise<Record<string, string | string[] | undefined>>;

export default async function Brief({ searchParams }: { searchParams: Params }) {
  const sp = await searchParams;
  const ales = Array.isArray(sp.exemplu) ? sp.exemplu[0] : sp.exemplu;

  const exemple: ExempluBrief[] = BRANDURI.map((b) => ({
    id: b.id,
    nume: b.nume,
    site: `/site/${b.id}`,
    produs: b.produs_promovat,
    detalii: b.detalii,
    brief: b.brief,
  }));

  return <EcranBrief exemple={exemple} initial={exemple.some((e) => e.id === ales) ? ales! : null} />;
}
