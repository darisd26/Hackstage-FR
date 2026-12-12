import { describe, expect, it } from "vitest";
import { citestePagina, extrageText, urlPermis } from "./citire";

const html = `<html><head><title>Ecou Fest</title><style>.x{color:red}</style></head>
<body><script>alert("secret")</script><main><h1>Ecou</h1><p>Trei zile   de muzică.</p></main></body></html>`;

describe("citire", () => {
  it("scoate textul fara script si style", () => {
    const t = extrageText(html);
    expect(t).toContain("Trei zile de muzică.");
    expect(t).toContain("Ecou Fest");
    expect(t).not.toContain("alert");
    expect(t).not.toContain("color:red");
  });
  it("limiteaza textul", () => {
    expect(extrageText(`<body>${"a ".repeat(10000)}</body>`).length).toBeLessThanOrEqual(8000);
  });
  it("citeste prin fetch injectat si raporteaza erori", async () => {
    const ok = await citestePagina("https://exemplu.test/", { fetch: async () => new Response(html) });
    expect(ok.eroare).toBeNull();
    expect(ok.text).toContain("muzică");
    const rau = await citestePagina("https://exemplu.test/", { fetch: async () => new Response("x", { status: 500 }) });
    expect(rau.eroare).toBe("nu_se_poate_citi");
  });
  it("nu citeste adrese interne, in afara originii aplicatiei", () => {
    expect(urlPermis("http://127.0.0.1:8080/x")).toBe(false);
    expect(urlPermis("file:///etc/passwd")).toBe(false);
    expect(urlPermis("http://localhost:3000/site/brand-03", "http://localhost:3000")).toBe(true);
    expect(urlPermis("https://exemplu.ro")).toBe(true);
  });
});
