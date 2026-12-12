// Jobul de brand: citire site -> public -> valori -> linii roșii -> potrivire. Emite EvenimentProgres.
// Regula din anexa 25: la brandurile din data/branduri.ts, valorile, publicul țintă, liniile roșii, competitorii,
// platforma și bugetul vin FIXE din date; AI-ul completează doar ce nu e fixat. La un URL străin rămâne ce găsește AI-ul.
import { brandDupaId, type BrandFix } from "@/data/branduri";
import type {
  AmprentaBrand,
  CitireSite,
  DistributieVarsta,
  EvenimentProgres,
  RezultatPotrivire,
  SubiectSensibil,
  SursaCampo,
  StareJob,
  StarePas,
  Ton,
  Valoare,
} from "@/lib/types";
import { citestePagina } from "./citire";
import { extrageBugetDinText, extragePlatformeDinText } from "./local";
import {
  citireSite,
  modelRapid,
  pasLiniiRosii,
  pasPublic,
  pasValori,
  type ClientAi,
  type OptiuniPas,
} from "./pasi";
import type { CitireSiteAi, LiniiRosiiAi, PublicAi, ValoriAi } from "./schemas";

export const PASI = [
  { cheie: "citire_site", eticheta: "Citesc site-ul" },
  { cheie: "public", eticheta: "Public" },
  { cheie: "valori", eticheta: "Valori" },
  { cheie: "linii_rosii", eticheta: "Linii roșii" },
  { cheie: "potrivire", eticheta: "Caut creatori" },
] as const;

export interface OptiuniJob {
  brand_id?: string;
  url?: string;
  produs?: string;
  detalii?: string;
  brief?: string;
  emite: (e: EvenimentProgres) => void;
  client: ClientAi;
  fetch?: typeof fetch;
  origin: string;
  model?: string;
  timeoutMs?: number;
  /**
   * Calculează potrivirea direct, în același proces (fără cerere HTTP către /api/match).
   * Lipsă = POST la `${origin}/api/match` (folosit în teste cu fetch simulat).
   */
  potriveste?: (amprenta: AmprentaBrand) => RezultatPotrivire | Promise<RezultatPotrivire>;
}

export interface RezultatJob {
  amprenta: AmprentaBrand | null;
  potrivire: RezultatPotrivire | null;
  citire_site: CitireSite | null;
  stare_job: StareJob;
}

const VARSTA_NEUTRA: DistributieVarsta = { "13-17": 0, "18-24": 50, "25-34": 50, "35-44": 0, "45+": 0 };
const TON_NEUTRU: Ton = { umor: 0.5, seriozitate: 0.5, energie: 0.5, eleganta: 0.5, autenticitate: 0.5, controversa: 0.5 };

const unic = <T>(l: T[]): T[] => [...new Set(l)];

function intervalVarsta(v: DistributieVarsta): string {
  const grupe: [keyof DistributieVarsta, number, number][] = [
    ["13-17", 13, 17],
    ["18-24", 18, 24],
    ["25-34", 25, 34],
    ["35-44", 35, 44],
    ["45+", 45, 99],
  ];
  const active = grupe.filter(([k]) => v[k] > 0);
  if (!active.length) return "vârstă necunoscută";
  const min = active[0][1];
  const max = active[active.length - 1][2];
  return max === 99 ? `${min}+ ani` : `${min}–${max} de ani`;
}

function numeDinUrl(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export async function ruleazaJobBrand(opt: OptiuniJob): Promise<RezultatJob> {
  const brand: BrandFix | undefined = opt.brand_id ? brandDupaId(opt.brand_id) : undefined;
  const jobId = brand ? `job-${brand.id}` : `job-brand-url-${Date.now().toString(36)}`;
  const model = opt.model ?? modelRapid();
  const total = PASI.length;
  let stareJob: StareJob = "in_lucru";

  const emitePas = (i: number, stare_pas: StarePas, mesaj: string | null, stare_job: StareJob = "in_lucru", cuAi = true) => {
    stareJob = stare_job;
    opt.emite({
      job_id: jobId,
      tip_job: "brand",
      pas: PASI[i].cheie,
      eticheta: PASI[i].eticheta,
      index: i + 1,
      total,
      stare_pas,
      stare_job,
      mesaj,
      model: cuAi ? model : null,
      timestamp: new Date().toISOString(),
    });
  };
  const esec = (citire: CitireSite | null): RezultatJob => ({ amprenta: null, potrivire: null, citire_site: citire, stare_job: "esuat" });

  const textDetaliiUser = [
    opt.produs?.trim() ? `Produs: ${opt.produs.trim()}` : "",
    opt.detalii?.trim() ? `Despre firmă: ${opt.detalii.trim()}` : "",
    opt.brief?.trim() ? `Brief: ${opt.brief.trim()}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  if (!brand && !opt.url && !textDetaliiUser) {
    emitePas(0, "esuat", opt.brand_id ? "Brand necunoscut." : "Lipsește brandul, adresa site-ului sau detaliile firmei.", "esuat");
    return esec(null);
  }

  /** Rulează un pas AI cu evenimente. Null la eșec (după „reincerc” + „esuat”). */
  async function pasAi<T>(i: number, f: (o: OptiuniPas) => Promise<T>, mesaj: (r: T) => string): Promise<T | null> {
    emitePas(i, "in_lucru", null);
    try {
      const r = await f({
        client: opt.client,
        model,
        timeoutMs: opt.timeoutMs,
        laReincerc: () => emitePas(i, "reincerc", null),
      });
      emitePas(i, "gata", mesaj(r));
      return r;
    } catch {
      // La brand fix jobul continuă cu valorile fixe; la URL străin se oprește.
      emitePas(i, "esuat", "Nu am putut citi răspunsul AI.", brand ? "in_lucru" : "esuat");
      return null;
    }
  }

  // 1. citire_site
  const urlSite = brand ? `${opt.origin}/site/${brand.id}` : opt.url ?? "";
  let textSite = "";
  let siteCitit = false;
  if (urlSite) {
    const pagina = await citestePagina(urlSite, { fetch: opt.fetch, origin: opt.origin });
    if (!pagina.eroare && pagina.text) {
      textSite = pagina.text;
      siteCitit = true;
    } else if (brand) {
      textSite = brand.text_site; // brandul e în date: nu depindem de rețea
      siteCitit = true;
    } else if (!textDetaliiUser) {
      emitePas(0, "esuat", "Nu pot citi site-ul.", "esuat");
      return esec(null);
    } else {
      textSite = textDetaliiUser;
    }
  } else {
    textSite = textDetaliiUser;
  }
  const textAi = brand
    ? `${textSite}\n\nBrief: ${brand.brief}\nDespre firmă: ${brand.detalii}`
    : siteCitit && textDetaliiUser
      ? `${textSite}\n\n${textDetaliiUser}`
      : textSite;

  const citireAi = await pasAi(
    0,
    (o) => citireSite(textSite, o),
    (r) => `${brand?.nume ?? r.nume_brand ?? (urlSite ? numeDinUrl(urlSite) : "Brand propriu")}: ${r.produs ?? r.ce_vinde ?? "site citit"}`,
  );
  if (!citireAi && !brand) return esec(null);
  const citire: CitireSite | null = citireAi && construiesteCitire(urlSite, textSite, citireAi);

  // 2. public
  const publicAi = await pasAi(
    1,
    (o) => pasPublic(textAi, o),
    (r) => {
      const v = brand?.public_fix?.varsta_text ?? (r.varsta ? intervalVarsta(r.varsta) : "vârstă necunoscută");
      const orase = brand?.public_fix?.orase ?? r.orase;
      return `Public: ${[v, ...orase].join(", ")}`;
    },
  );
  if (!publicAi && !brand) return esec(citire);

  // 3. valori
  const valoriAi = await pasAi(
    2,
    (o) => pasValori(textAi, o),
    (r) => `Valori: ${(brand?.valori_fixe ?? unic(r.valori)).join(", ")}`,
  );
  if (!valoriAi && !brand) return esec(citire);

  // 4. linii roșii
  const liniiAi = await pasAi(
    3,
    (o) => pasLiniiRosii(textAi, o),
    (r) => {
      const l = brand?.linii_rosii ?? unic(r.linii_rosii);
      return `Linii roșii: ${l.length ? l.join(", ") : "niciuna găsită"}`;
    },
  );
  if (!liniiAi && !brand) return esec(citire);

  const amprenta = construiesteAmprenta({
    brand,
    urlSite,
    citire,
    citireAi,
    publicAi,
    valoriAi,
    liniiAi,
    custom: brand ? undefined : { produs: opt.produs, detalii: opt.detalii, brief: opt.brief, siteCitit },
  });

  // 5. potrivire
  emitePas(4, "in_lucru", null, "in_lucru", false);
  try {
    let potrivire: RezultatPotrivire;
    if (opt.potriveste) {
      potrivire = await opt.potriveste(amprenta);
    } else {
      const f = opt.fetch ?? fetch;
      const r = await f(`${opt.origin}/api/match`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amprenta }),
        signal: AbortSignal.timeout(30_000),
      });
      if (!r.ok) throw new Error(`match ${r.status} (${opt.origin})`);
      potrivire = (await r.json()) as RezultatPotrivire;
    }
    emitePas(
      4,
      "gata",
      potrivire.top.length > 0
        ? `${potrivire.creatori_analizati} de creatori verificați, ${potrivire.top.length} în top`
        : "Analiza brandului e gata (niciun creator nu se potrivește pe criteriile actuale).",
      "gata",
      false,
    );
    return { amprenta, potrivire, citire_site: citire, stare_job: "gata" };
  } catch (e) {
    console.error(`[brand-job] potrivirea a eșuat: ${e instanceof Error ? e.message : "eroare"}`);
    emitePas(4, "esuat", "Nu am putut calcula potrivirea.", "esuat", false);
    return { amprenta, potrivire: null, citire_site: citire, stare_job: stareJob };
  }
}

function construiesteCitire(url: string, text: string, a: CitireSiteAi): CitireSite {
  return {
    url,
    pagini_citite: 1,
    caractere: text.length,
    ce_vinde: a.ce_vinde ?? "",
    produs: a.produs ?? "",
    pret: a.pret ?? "",
    public_probabil: a.public_probabil ?? "",
    orase: a.orase,
    valori: unic(a.valori),
    ton_texte: a.ton_texte ?? "",
    competitori_mentionati: a.competitori_mentionati,
    citate: a.citate,
    eroare: null,
    generat_cu_ai: true,
  };
}

export function construiesteAmprenta(d: {
  brand: BrandFix | undefined;
  urlSite: string;
  citire: CitireSite | null;
  citireAi: CitireSiteAi | null;
  publicAi: PublicAi | null;
  valoriAi: ValoriAi | null;
  liniiAi: LiniiRosiiAi | null;
  custom?: { produs?: string; detalii?: string; brief?: string; siteCitit?: boolean };
}): AmprentaBrand {
  const { brand, citire, citireAi, publicAi, valoriAi, liniiAi, custom } = d;
  const presupuneri: string[] = [];
  const areCustomText = Boolean(custom?.produs?.trim() || custom?.detalii?.trim() || custom?.brief?.trim());
  // Câmpurile completate de AI: la brand fix din site + brief; la custom din site + detalii sau doar una din ele.
  const sursaAi: SursaCampo = brand
    ? "ambele"
    : custom?.siteCitit && areCustomText
      ? "ambele"
      : areCustomText
        ? "brief"
        : "site";

  const fixPublic = brand?.public_fix ?? null;
  let varsta = fixPublic?.varsta ?? publicAi?.varsta ?? null;
  if (!varsta) {
    varsta = VARSTA_NEUTRA;
    presupuneri.push("Textul nu spune vârsta publicului; am pus 50% la 18–24 și 50% la 25–34 ca punct de pornire.");
  }
  let gen = fixPublic?.gen ?? publicAi?.gen ?? null;
  if (!gen) {
    gen = { B: 50, F: 50 };
    presupuneri.push("Textul nu spune genul publicului; am pus 50% bărbați și 50% femei ca punct de pornire.");
  }
  const orase = fixPublic?.orase ?? unic([...(publicAi?.orase ?? []), ...(publicAi ? [] : (citire?.orase ?? []))]);

  let valori: Valoare[] = brand?.valori_fixe ?? unic(valoriAi?.valori ?? citire?.valori ?? []);
  if (!brand?.valori_fixe && !valoriAi && valori.length) presupuneri.push("Valorile vin din citirea site-ului, nu din pasul de valori.");
  let ton = brand?.ton_fix ?? valoriAi?.ton ?? null;
  if (!ton) {
    ton = TON_NEUTRU;
    presupuneri.push("Tonul nu a putut fi estimat; am pus 0,5 pe toate axele.");
  }
  if (!valori.length) valori = [];

  const linii: SubiectSensibil[] = brand?.linii_rosii ?? unic(liniiAi?.linii_rosii ?? []);
  const competitori = brand?.competitori ?? unic([...(liniiAi?.competitori ?? []), ...(citire?.competitori_mentionati ?? [])]);

  const nume = brand?.nume ?? citireAi?.nume_brand ?? (d.urlSite ? numeDinUrl(d.urlSite) : custom?.produs?.trim() || "Brand propriu");
  const industrie = brand?.industrie ?? citireAi?.industrie ?? "business";
  const produs = brand?.produs_promovat ?? (custom?.produs?.trim() || citireAi?.produs || "");

  let platforme: string[];
  let principala: string;
  let buget: number;
  let obiectiv: string;
  let cati: { min: number; max: number };
  let perioada: string;
  let rezumat: string;
  if (brand) {
    platforme = brand.platforme;
    principala = brand.platforma_principala;
    buget = brand.buget_eur;
    obiectiv = brand.obiectiv;
    cati = brand.cati_creatori;
    perioada = brand.perioada;
    rezumat =
      `${brand.nume} (${brand.industrie}, ${brand.oras_vechime}) promovează ${brand.produs_promovat}; ` +
      `obiectiv: ${brand.obiectiv}, pe ${brand.platforma_principala}, buget ${brand.buget_eur} €, ${brand.perioada}.`;
  } else {
    const textCustom = [custom?.produs, custom?.detalii, custom?.brief].filter(Boolean).join(" ");
    const bugetExtras = extrageBugetDinText(textCustom);
    const dinText = extragePlatformeDinText(textCustom);
    platforme = dinText.length ? dinText : ["tiktok"];
    principala = platforme[0]!;
    buget = bugetExtras ?? 5000;
    obiectiv = "notorietate";
    cati = { min: 3, max: 5 };
    perioada = "";
    if (!custom?.siteCitit && d.urlSite) {
      presupuneri.push(`Nu am putut descărca pagina ${d.urlSite}; am analizat detaliile introduse de tine.`);
    }
    if (!bugetExtras) {
      presupuneri.push("Nu ai menționat bugetul; am pus 5.000 € ca punct de pornire — îl poți modifica mai sus.");
    }
    rezumat = `${nume}: ${citireAi?.ce_vinde ?? citire?.ce_vinde ?? (custom?.detalii?.trim() || "brand analizat")}`;
  }

  return {
    id: brand?.id ?? `url-${numeDinUrl(d.urlSite).replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`,
    nume,
    industrie,
    produs,
    public_tinta: { varsta, gen, orase },
    valori,
    ton,
    linii_rosii: linii,
    linii_rosii_altele: [],
    competitori,
    platforme,
    platforma_principala: principala,
    buget_eur: buget,
    obiectiv,
    cati_creatori: cati,
    perioada,
    rezumat,
    surse: {
      valori: brand?.valori_fixe ? "brief" : sursaAi,
      ton: brand?.ton_fix ? "brief" : sursaAi,
      public_tinta: fixPublic ? "brief" : sursaAi,
      buget_eur: "brief",
    },
    presupuneri,
    generat_cu_ai: true,
  };
}
