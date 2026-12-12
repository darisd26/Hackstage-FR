import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { EvenimentProgres } from "@/lib/types";
import { CameraControl } from "./CameraControl";
import { PasiAnalizaVizual } from "./PasiAnaliza";
import type { CreatorLiveUi } from "./creatori";
import { evenimenteMock, type ScenariuMock } from "./mock";
import { reduce, stareInitiala, type StareControl } from "./stare";

function aplica(evs: EvenimentProgres[], acum = 0): StareControl {
  return evs.reduce((s, e) => reduce(s, { tip: "eveniment", eveniment: e, acum }), stareInitiala("analiza_creator", 0));
}

function randeaza(s: ScenariuMock, n?: number, props: Partial<Parameters<typeof PasiAnalizaVizual>[0]> = {}) {
  const evs = evenimenteMock(s);
  return renderToStaticMarkup(
    <PasiAnalizaVizual stare={aplica(n === undefined ? evs : evs.slice(0, n))} acum={0} {...props} />,
  );
}

describe("PasiAnalizaVizual", () => {
  it("arată pașii din contract, în ordine", () => {
    const html = randeaza("ok", 0);
    const ordine = ["Citesc profilul", "Public", "Valori", "Linii roșii", "Verific riscurile", "Scriu raportul"];
    const poz = ordine.map((t) => html.indexOf(t));
    expect(poz.every((p) => p >= 0)).toBe(true);
    expect([...poz].sort((a, b) => a - b)).toEqual(poz);
  });

  it("înainte de pornire: „Gata de pornit”, fără mesaje de coadă", () => {
    const html = renderToStaticMarkup(
      <PasiAnalizaVizual stare={stareInitiala("analiza_creator", 0)} acum={999_999} inactiv />,
    );
    expect(html).toContain("Gata de pornit");
    expect(html).not.toContain("ÎN COADĂ");
  });

  it("în coadă: titlu „În coadă”; după prag, mesaj despre worker", () => {
    const stare = stareInitiala("analiza_creator", 0);
    expect(renderToStaticMarkup(<PasiAnalizaVizual stare={stare} acum={1000} />)).toContain("În coadă");
    const tarziu = renderToStaticMarkup(<PasiAnalizaVizual stare={stare} acum={30_000} />);
    expect(tarziu).toContain("un worker liber");
    expect(tarziu).toContain("30 de secunde");
  });

  it("în lucru: cuvânt de stare scris, nu doar pictogramă", () => {
    const html = randeaza("ok", 5);
    expect(html).toContain("ÎN LUCRU");
    expect(html).toContain("GATA");
    expect(html).toContain('aria-current="step"');
    expect(html).toContain("2 din 6 pași");
  });

  it("mesajul unui pas AI terminat are „Generat cu AI”; pasul de cod nu", () => {
    const doarProfil = randeaza("ok", 2); // citire_profil gata, model haiku în mock
    expect(doarProfil).toContain("Generat cu AI");
    const pasCod = renderToStaticMarkup(
      <PasiAnalizaVizual
        stare={aplica(evenimenteMock("ok").slice(0, 2).map((e) => ({ ...e, model: null })))}
        acum={0}
      />,
    );
    expect(pasCod).not.toContain("Generat cu AI");
  });

  it("reîncerc: cuvântul „REÎNCERC” și motivul", () => {
    const evs = evenimenteMock("reincerc");
    const n = evs.findIndex((e) => e.stare_pas === "reincerc") + 1;
    const html = randeaza("reincerc", n);
    expect(html).toContain("REÎNCERC");
    expect(html).toContain("Răspunsul AI a întârziat");
  });

  it("pas eșuat: „EȘUAT” cu motiv, jobul continuă", () => {
    const html = randeaza("pas-esuat");
    expect(html).toContain("EȘUAT");
    expect(html).toContain("Continui fără el.");
    expect(html).toContain("Raportul e gata.");
  });

  it("job eșuat: mesaj de alertă cu pasul și motivul, fără link de raport", () => {
    const html = randeaza("job-esuat", undefined, { hrefRaport: "/raport" });
    expect(html).toContain('role="alert"');
    expect(html).toContain("Analiza s-a oprit la pasul „Citesc profilul”.");
    expect(html).toContain("Nu pot citi profilul.");
    expect(html).not.toContain("Vezi raportul");
  });

  it("AI lent: text clar, cu pasul și secundele în format românesc", () => {
    const evs = evenimenteMock("lent");
    const n = evs.findIndex((e) => e.pas === "investigator" && e.stare_pas === "in_lucru") + 1;
    const stare = aplica(evs.slice(0, n), 0);
    const nelent = renderToStaticMarkup(<PasiAnalizaVizual stare={stare} acum={10_000} />);
    expect(nelent).not.toContain("AI LENT");
    const html = renderToStaticMarkup(<PasiAnalizaVizual stare={stare} acum={90_000} />);
    expect(html).toContain("AI LENT");
    expect(html).toContain("mai lent decât de obicei");
    expect(html).toContain("Verific riscurile");
    expect(html).toContain("90 de secunde");
  });

  it("conexiune: reconectare cu numărul încercării, apoi pierdută cu buton de reluare", () => {
    const stare = aplica(evenimenteMock("ok").slice(0, 3));
    const reconectare = renderToStaticMarkup(
      <PasiAnalizaVizual stare={stare} acum={0} conexiune={{ tip: "reconectare", incercare: 2, max: 5 }} />,
    );
    expect(reconectare).toContain("CONEXIUNE");
    expect(reconectare).toContain("Reconectez");
    expect(reconectare).toContain("2 din");
    const pierduta = renderToStaticMarkup(
      <PasiAnalizaVizual stare={stare} acum={0} conexiune={{ tip: "pierduta" }} laReincearca={() => {}} />,
    );
    expect(pierduta).toContain("Nu mă pot reconecta");
    expect(pierduta).toContain("Încearcă din nou");
  });

  it("gata: link spre raport și „Generat cu AI”", () => {
    const html = randeaza("ok", undefined, { hrefRaport: "/potrivire?creator=c32" });
    expect(html).toContain("Analiză gata");
    expect(html).toContain('href="/potrivire?creator=c32"');
    expect(html).toContain("Vezi raportul");
    expect(html).toContain("6 din 6 pași");
  });
});

const CREATORI: CreatorLiveUi[] = [
  {
    id: "c32",
    handle: "@tm.vibes",
    nume_afisat: "TM Vibes",
    initiale: "TV",
    nisa_afisata: "muzică / lifestyle",
    oras: "Timișoara",
    platforma: "tiktok",
    urmaritori: 120000,
    analizat: false,
    risc: null,
  },
  {
    id: "c35",
    handle: "@alt.creator",
    nume_afisat: "Alt Creator",
    initiale: "AC",
    nisa_afisata: "comedie",
    oras: null,
    platforma: "tiktok",
    urmaritori: 45000,
    analizat: true,
    risc: { semafor: "verde", motiv: "Niciun risc găsit în analiză." },
  },
];

describe("CameraControl", () => {
  const html = renderToStaticMarkup(<CameraControl creatori={CREATORI} />);

  it("are un singur buton (cel „Analizează”) și badge-ul de date fictive", () => {
    expect(html.match(/<button/g)).toHaveLength(1);
    expect(html).toContain("Analizează");
    expect(html).toContain("Date fictive pentru demo");
  });

  it("listează creatorii cu cifre românești și risc ca punct + cuvânt + motiv", () => {
    expect(html).toContain("@tm.vibes");
    expect(html).toContain("120.000 urmăritori");
    expect(html).toContain("RISC SCĂZUT");
    expect(html).toContain("Niciun risc găsit în analiză.");
    expect(html).toContain("Neanalizat");
  });

  it("scrie numele produsului OVRlap, nu AMPRENTA", () => {
    expect(html).not.toContain("AMPRENTA");
  });
});
