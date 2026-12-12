// Ecranul 6 · conceptul de campanie. Exemplu: /campanie?brand=brand-03&creator=c04
import { notFound } from "next/navigation";
import { brandDupaId } from "@/data/branduri";
import { EcranCampanie } from "@/components/campanie/EcranCampanie";
import { creatorDupaId } from "@/lib/campanie/genereaza";

export const metadata = { title: "Conceptul de campanie · OVRlap" };

const PLATFORME: Record<string, string> = { tiktok: "TikTok", instagram: "Instagram", youtube: "YouTube" };

type Params = Promise<Record<string, string | string[] | undefined>>;

function unu(v: string | string[] | undefined): string {
  return (Array.isArray(v) ? v[0] : v) ?? "";
}

export default async function Campanie({ searchParams }: { searchParams: Params }) {
  const sp = await searchParams;
  const brand = brandDupaId(unu(sp.brand));
  const creator = creatorDupaId(unu(sp.creator));
  if (!brand || !creator) notFound();

  return (
    <EcranCampanie
      brand_id={brand.id}
      creator_id={creator.id}
      numeBrand={brand.nume}
      handleCreator={creator.handle}
      platforma={PLATFORME[brand.platforma_principala] ?? brand.platforma_principala}
    />
  );
}
