// Cei 6 pași ai analizei unui creator. Aceeași logică o folosesc jobul din worker (cu observator care emite
// evenimente SSE) și scriptul pentru c01–c30 (fără observator). Cheile și etichetele pașilor vin din lib/jobs/pasi.ts.
import texteLive from '../../data/creatori/texte-live.json';
import type { CreatorMotor } from '../engine/intrari';
import { PASI, type PasDef } from '../jobs/pasi';
import { EroarePas, cereJson, modeleDinEnv, type ClientAi, type ModeleAi, type Semafor } from './ai';
import { construiesteIntrare, pesteToxic, procenteComentarii, surseText, type IntrareAnaliza } from './calcule';
import {
  promptInvestigator,
  promptLinii,
  promptPublic,
  promptValori,
  promptVerificare,
} from './prompturi';
import {
  RezInvestigatorSchema,
  RezLiniiSchema,
  RezPublicSchema,
  RezValoriSchema,
  RezVerificareSchema,
  asambleazaRaport,
  filtreazaCitate,
  normalizeazaMotivatori,
  pluralizeaza,
  type PieseRaport,
  type RaportAnaliza,
} from './raport';

// ---------- Ce model folosește fiecare pas ----------

export type RolModel = 'rapid' | 'bun' | 'mare';

export const ROL_PAS: Record<string, RolModel> = {
  public: 'rapid',
  valori: 'rapid',
  linii_rosii: 'rapid',
  investigator: 'bun',
  sinteza: 'mare',
};

/** Numele modelului pasului, sau null la pașii de cod (citire_profil). */
export function modelPas(cheie: string, modele: ModeleAi): string | null {
  const rol = ROL_PAS[cheie];
  return rol ? modele[rol] : null;
}

// ---------- Observatorul (emite evenimentele, salvează raportul) ----------

export interface InfoSfarsit {
  pas: PasDef;
  index: number;
  stare: 'gata' | 'esuat';
  /** true doar la citire_profil eșuat: jobul se oprește */
  fatal: boolean;
  mesaj: string | null;
  model: string | null;
  /** doar la sinteza reușită: raportul gata de salvat */
  raport?: RaportAnaliza;
}

export interface Observator {
  inceput(pas: PasDef, index: number, model: string | null): Promise<void>;
  reincerc(pas: PasDef, index: number, model: string | null): Promise<void>;
  sfarsit(info: InfoSfarsit): Promise<void>;
}

export const FARA_OBSERVATOR: Observator = {
  async inceput() {},
  async reincerc() {},
  async sfarsit() {},
};

/** Eroare care oprește jobul (creator inexistent). `message` e un cod scurt, fără detalii interne. */
export class EroareFatala extends Error {
  constructor(cod: string) {
    super(cod);
    this.name = 'EroareFatala';
  }
}

export interface OptiuniExecutie {
  client?: ClientAi;
  modele?: ModeleAi;
  timeoutMs?: number;
  semafor?: Semafor;
  /** Textele live (forma din data/creatori/texte-live.json). Implicit fișierul din repo. */
  texte?: unknown;
}

const NUME_MOTIVATOR: Record<string, string> = {
  statut: 'statut',
  economie: 'economie',
  distractie: 'distracție',
  siguranta: 'siguranță',
  apartenenta: 'apartenență',
  curiozitate: 'curiozitate',
};

function mesajEroare(e: unknown): string {
  if (e instanceof EroarePas) {
    switch (e.cod) {
      case 'timeout':
        return 'Fără răspuns la timp.';
      case 'json_invalid':
        return 'Răspuns AI invalid.';
      case 'lipsa_model':
        return 'Model AI neconfigurat.';
      case 'lipsa_cheie':
        return 'Cheia AI lipsește.';
      default:
        return 'Eroare la apelul AI.';
    }
  }
  return 'Eroare neașteptată.';
}

interface RezPasAi<T> {
  date: T;
  mesaj: string;
  scoase?: number;
}

/**
 * Rulează analiza unui creator, pas cu pas. Un pas AI eșuat nu oprește analiza (raport parțial, pasul e notat
 * în pasi_esuati); doar citire_profil eșuat aruncă EroareFatala.
 */
export async function executaAnaliza(
  incarcaCreator: () => Promise<CreatorMotor | null | undefined>,
  opt: OptiuniExecutie = {},
  obs: Observator = FARA_OBSERVATOR,
): Promise<RaportAnaliza> {
  const modele = opt.modele ?? modeleDinEnv();
  const texte = opt.texte ?? texteLive;
  const pasi = PASI.analiza_creator;
  const def = (cheie: string): { pas: PasDef; index: number } => {
    const i = pasi.findIndex((p) => p.cheie === cheie);
    return { pas: pasi[i]!, index: i + 1 };
  };

  // 1. citire_profil (cod, fără AI)
  const profil = def('citire_profil');
  await obs.inceput(profil.pas, profil.index, null);
  let intrare: IntrareAnaliza;
  try {
    const creator = await incarcaCreator();
    if (!creator) throw new EroareFatala('creator_inexistent');
    intrare = construiesteIntrare(creator, texte);
  } catch (e) {
    const cod = e instanceof EroareFatala ? e.message : 'citire_profil_esuata';
    await obs.sfarsit({
      ...profil,
      stare: 'esuat',
      fatal: true,
      mesaj: cod === 'creator_inexistent' ? 'Creator inexistent.' : 'Nu pot citi profilul.',
      model: null,
    });
    throw new EroareFatala(cod);
  }
  await obs.sfarsit({
    ...profil,
    stare: 'gata',
    fatal: false,
    mesaj: `${intrare.clipuri.length} clipuri, ${intrare.comentarii.length} comentarii, ${intrare.presa.length} articole`,
    model: null,
  });

  const piese: PieseRaport = {
    public: null,
    valori: null,
    linii: null,
    investigator: null,
    scoase: 0,
    modele: {},
    pasi_esuati: [],
  };

  const optiuni = (model: string, reinc: () => Promise<void>) => ({
    model,
    client: opt.client,
    timeoutMs: opt.timeoutMs,
    semafor: opt.semafor,
    laReincerc: reinc,
  });

  async function pasAi<T>(
    cheie: string,
    fn: (model: string, reinc: () => Promise<void>) => Promise<RezPasAi<T>>,
  ): Promise<T | null> {
    const { pas, index } = def(cheie);
    const model = modelPas(cheie, modele);
    await obs.inceput(pas, index, model);
    let rez: RezPasAi<T>;
    try {
      if (!model) throw new EroarePas('lipsa_model');
      rez = await fn(model, () => obs.reincerc(pas, index, model));
    } catch (e) {
      piese.pasi_esuati.push(cheie);
      await obs.sfarsit({ pas, index, stare: 'esuat', fatal: false, mesaj: mesajEroare(e), model });
      return null;
    }
    piese.scoase += rez.scoase ?? 0;
    piese.modele[cheie] = model!;
    await obs.sfarsit({ pas, index, stare: 'gata', fatal: false, mesaj: rez.mesaj, model });
    return rez.date;
  }

  // 2. public (RAPID)
  piese.public = await pasAi('public', async (model, reinc) => {
    const p = promptPublic(intrare);
    const r = await cereJson(RezPublicSchema, p.sistem, p.prompt, optiuni(model, reinc));
    const motivatori = normalizeazaMotivatori(r.motivatori);
    const top = Object.entries(motivatori)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 2)
      .filter(([, v]) => v > 0);
    const mesaj = `Public: ${top.map(([k, v]) => `${NUME_MOTIVATOR[k] ?? k} ${v}%`).join(', ')}`;
    return { date: { descriere: r.descriere, motivatori }, mesaj };
  });

  // 3. valori (RAPID)
  piese.valori = await pasAi('valori', async (model, reinc) => {
    const p = promptValori(intrare);
    const r = await cereJson(RezValoriSchema, p.sistem, p.prompt, optiuni(model, reinc));
    return { date: r, mesaj: `Valori: ${r.valori.slice(0, 3).join(', ')}` };
  });

  // 4. linii_rosii (RAPID): subiecte sensibile cu citat + etichetele comentariilor și ale clipurilor
  piese.linii = await pasAi('linii_rosii', async (model, reinc) => {
    const p = promptLinii(intrare);
    const r = await cereJson(RezLiniiSchema, p.sistem, p.prompt, optiuni(model, reinc));
    const { pastrate, scoase } = filtreazaCitate(r.subiecte, surseText(intrare));
    const vazuteSubiecte = new Set<string>();
    const subiecte = pastrate.filter((s) => {
      if (vazuteSubiecte.has(s.subiect)) return false;
      vazuteSubiecte.add(s.subiect);
      return true;
    });

    const nrComentarii = new Set(intrare.comentarii.map((c) => c.nr));
    const vazuteCom = new Set<number>();
    const comentarii = r.comentarii
      .filter((e) => {
        if (!nrComentarii.has(e.nr) || vazuteCom.has(e.nr)) return false;
        vazuteCom.add(e.nr);
        return true;
      })
      .sort((a, b) => a.nr - b.nr);

    const nrClipuri = new Set(intrare.clipuri.map((c) => c.nr));
    const vazuteClip = new Set<number>();
    const clipuri = r.clipuri
      .filter((c) => {
        if (!nrClipuri.has(c.nr) || vazuteClip.has(c.nr)) return false;
        vazuteClip.add(c.nr);
        return true;
      })
      .sort((a, b) => a.nr - b.nr);

    let mesaj =
      subiecte.length > 0
        ? pluralizeaza(subiecte.length, 'subiect sensibil', 'subiecte sensibile')
        : 'Nicio linie roșie atinsă';
    const procente = procenteComentarii(comentarii.map((c) => c.eticheta));
    if (comentarii.length > 0 && pesteToxic(procente)) mesaj += ` · ${procente.tox}% comentarii toxice`;
    return { date: { subiecte, comentarii, clipuri }, mesaj, scoase };
  });

  // 5. investigator (BUN)
  piese.investigator = await pasAi('investigator', async (model, reinc) => {
    const p = promptInvestigator(intrare);
    const r = await cereJson(RezInvestigatorSchema, p.sistem, p.prompt, optiuni(model, reinc));
    const surse = surseText(intrare);
    // riscul comentarii_toxice îl adaugă codul, nu AI-ul
    const riscuri = filtreazaCitate(
      r.riscuri.filter((x) => x.tip !== 'comentarii_toxice'),
      surse,
    );
    const semne = filtreazaCitate(r.semne_bune, surse);
    // numărul afișat include și riscul comentarii_toxice, pe care asambleazaRaport îl adaugă după (aceeași regulă)
    const etichetePas4 = piese.linii?.comentarii ?? [];
    const toxicAdaugat =
      etichetePas4.length > 0 && pesteToxic(procenteComentarii(etichetePas4.map((e) => e.eticheta)));
    const nr = riscuri.pastrate.length + (toxicAdaugat ? 1 : 0);
    let mesaj = nr === 0 ? 'Niciun risc găsit' : pluralizeaza(nr, 'risc găsit', 'riscuri găsite');
    if (r.nimic_in_presa) mesaj += ' · Nimic negativ în presă';
    return {
      date: { riscuri: riscuri.pastrate, semne_bune: semne.pastrate, nimic_in_presa: r.nimic_in_presa },
      mesaj,
      scoase: riscuri.scoase + semne.scoase,
    };
  });

  // 6. sinteza: cod care asamblează raportul + o singură verificare pe MARE
  const sinteza = def('sinteza');
  const modelSinteza = modelPas('sinteza', modele);
  await obs.inceput(sinteza.pas, sinteza.index, modelSinteza);
  const raport = asambleazaRaport(intrare, { ...piese, modele: { ...piese.modele } });
  if (modelSinteza) {
    try {
      const p = promptVerificare(intrare, JSON.stringify(raport));
      const r = await cereJson(
        RezVerificareSchema,
        p.sistem,
        p.prompt,
        optiuni(modelSinteza, () => obs.reincerc(sinteza.pas, sinteza.index, modelSinteza)),
      );
      raport.verificare_finala = {
        facuta: true,
        observatii: [...raport.verificare_finala.observatii, ...r.observatii.slice(0, 5)],
      };
      raport.modele.sinteza = modelSinteza;
    } catch (e) {
      const cauza = e instanceof EroarePas && e.cod === 'timeout' ? 'fără răspuns la timp' : 'eroare la apel';
      raport.verificare_finala.observatii.push(`Verificarea finală nu a fost făcută: ${cauza}.`);
    }
  } else {
    raport.verificare_finala.observatii.push('Verificarea finală nu a fost făcută: model neconfigurat.');
  }
  const k = raport.verificare_finala.observatii.length;
  await obs.sfarsit({
    ...sinteza,
    stare: 'gata',
    fatal: false,
    mesaj: k > 0 ? `Raport gata · ${pluralizeaza(k, 'observație', 'observații')}` : 'Raport gata',
    model: modelSinteza,
    raport,
  });
  return raport;
}
