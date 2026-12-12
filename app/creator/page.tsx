// Ecranul creatorului (anexe/14): „Aș putea lucra cu brandul X?”. Exemplu: /creator?id=c32&onorariu=700&linie=cosmetice
// Brandurile se calculează aici, pe server, fără AI: aceleași filtre și aceeași formulă ca top-ul brandului.
// După analiză, ecranul face router.refresh și pagina citește amprenta nouă din tabelul rapoarte.
import { EcranCreator, type AnalizaAfisata, type ProfilLive } from "@/components/creator/EcranCreator";
import { BRANDURI } from "@/data/branduri";
import { branduriFixe } from "@/lib/creator/branduri-fixe";
import { branduriPentruCreator, cuPreferinte } from "@/lib/creator/branduri-creator";
import { amprentaSalvata } from "@/lib/creator/raport-creator";
import { CREATORI } from "@/lib/engine/sursa-creatori";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sunt creator · OVRlap" };

type Valoare = string | string[] | undefined;
type Params = Promise<Record<string, Valoare>>;

const unul = (v: Valoare) => (Array.isArray(v) ? v[0] : v);
const toate = (v: Valoare) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

export default async function Creator({ searchParams }: { searchParams: Params }) {
  const sp = await searchParams;

  const profiluri: ProfilLive[] = CREATORI.filter((c) => c.live).map((c) => ({
    id: c.id,
    handle: c.handle,
    nume: c.nume_afisat,
    platforma: c.platforma_principala,
    onorariu_eur: c.onorariu_eur,
  }));
  const industrii = [...new Set(BRANDURI.map((b) => b.industrie))];

  const id = unul(sp.id);
  const profil = CREATORI.find((c) => c.live && c.id === id) ?? null;
  const linii = toate(sp.linie).filter((l) => industrii.includes(l));
  const onorariuText = unul(sp.onorariu);
  const onorariu = onorariuText ? Number(onorariuText) : NaN;

  let analiza: AnalizaAfisata | null = null;
  if (profil) {
    const amprenta = profil.amprenta ?? (await amprentaSalvata(profil.id));
    if (amprenta) {
      const creator = cuPreferinte(
        { ...profil, amprenta },
        { linii_rosii: linii, onorariu_eur: Number.isFinite(onorariu) ? onorariu : null },
      );
      const branduri = branduriFixe();
      analiza = {
        rezumat: amprenta.rezumat,
        valori: amprenta.valori,
        onorariu_eur: creator.onorariu_eur,
        nume_branduri: Object.fromEntries(branduri.map((b) => [b.amprenta.id, b.amprenta.nume])),
        rezultat: branduriPentruCreator(creator, branduri),
      };
    }
  }

  return (
    <EcranCreator
      profiluri={profiluri}
      industrii={industrii}
      selectat={profil ? profil.id : null}
      liniiInitiale={linii}
      onorariuInitial={Number.isFinite(onorariu) ? String(onorariu) : ""}
      analiza={analiza}
    />
  );
}
