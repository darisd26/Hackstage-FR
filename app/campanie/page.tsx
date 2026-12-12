// Ecranul 6 · conceptul de campanie. Exemplu: /campanie?brand=brand-03&creator=c04
import { notFound } from "next/navigation";
import { brandDupaId } from "@/data/branduri";
import { EcranCampanie } from "@/components/campanie/EcranCampanie";
import { creatorDupaId } from "@/lib/campanie/genereaza";
import { reteaDeCampanie } from "@/lib/engine/platforma";

export const metadata = { title: "Conceptul de campanie · OVRlap" };

const PLATFORME: Record<string, string> = { tiktok: "TikTok", instagram: "Instagram", youtube: "YouTube" };

type Params = Promise<Record<string, string | string[] | undefined>>;

function unu(v: string | string[] | undefined): string {
  return (Array.isArray(v) ? v[0] : v) ?? "";
}

export default async function Campanie({ searchParams }: { searchParams: Params }) {
  const sp = await searchParams;
  const brandId = unu(sp.brand);
  const brand = brandDupaId(brandId);
  const creator = creatorDupaId(unu(sp.creator));
  // Un brand din afara demo-ului (site lipit) nu e în date: numele și amprenta lui vin din sesiunea browserului.
  if (!brandId || !creator) notFound();
  // Rețeaua vine de pe cardul din top 5 (?retea=); altfel, cea pe care ar posta creatorul pentru brand.
  const cerut = unu(sp.retea);
  const retea =
    cerut in PLATFORME
      ? cerut
      : brand
        ? (reteaDeCampanie(brand, creator) ?? brand.platforma_principala)
        : creator.platforma_principala;

  return (
    <EcranCampanie
      brand_id={brandId}
      creator_id={creator.id}
      numeBrand={brand?.nume ?? ""}
      handleCreator={creator.handle}
      platforma={PLATFORME[retea] ?? retea}
      retea={retea}
    />
  );
}
