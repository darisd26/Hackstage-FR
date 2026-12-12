// Conceptul de campanie pentru un brand din afara demo-ului (site lipit pe ecranul 2): serverul îl primește din amprentă.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { POST } from "@/app/api/campaign/route";
import { ECOU_FEST } from "@/lib/engine/fixtures/brand-03";
import type { AmprentaBrand } from "@/lib/types";
import { brandDinAmprenta } from "./genereaza";

const AMPRENTA: AmprentaBrand = { ...ECOU_FEST, id: "url-firma-test-ro", nume: "Firma Test" };

const cerere = (corp: unknown) =>
  new Request("http://localhost/api/campaign", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(corp),
  });

describe("brand din afara demo-ului", () => {
  let cheie: string | undefined;
  beforeEach(() => {
    cheie = process.env.ANTHROPIC_API_KEY;
    delete process.env.ANTHROPIC_API_KEY;
  });
  afterEach(() => {
    if (cheie !== undefined) process.env.ANTHROPIC_API_KEY = cheie;
  });

  it("brandDinAmprenta păstrează datele amprentei și nu inventează cod de reducere", () => {
    const b = brandDinAmprenta(AMPRENTA);
    expect(b.id).toBe("url-firma-test-ro");
    expect(b.nume).toBe("Firma Test");
    expect(b.valori_fixe).toEqual(AMPRENTA.valori);
    expect(b.linii_rosii).toEqual(AMPRENTA.linii_rosii);
    expect(b.buget_eur).toBe(AMPRENTA.buget_eur);
    expect(b.cod_reducere).toBeNull();
  });

  it("fără amprentă: 404 brand_necunoscut, cu mesaj clar", async () => {
    const r = await POST(cerere({ brand_id: "url-firma-test-ro", creator_id: "c04" }));
    expect(r.status).toBe(404);
    expect((await r.json()).eroare).toBe("brand_necunoscut");
  });

  it("amprentă cu alt id decât brandul cerut: 404", async () => {
    const r = await POST(cerere({ brand_id: "url-alt-ro", creator_id: "c04", amprenta: AMPRENTA }));
    expect(r.status).toBe(404);
  });

  it("cu amprentă: trece de verificarea brandului (fără cheie AI în test răspunde 503, nu 404)", async () => {
    const r = await POST(cerere({ brand_id: "url-firma-test-ro", creator_id: "c04", amprenta: AMPRENTA }));
    expect(r.status).toBe(503);
  });
});
