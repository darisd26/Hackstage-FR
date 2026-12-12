// Citirea paginii unui site: HTML -> text curat (fără script/style), limitat la ~8.000 de caractere.
import * as cheerio from "cheerio";

export const LIMITA_CARACTERE = 8000;

export interface PaginaCitita {
  url: string;
  text: string;
  caractere: number;
  eroare: "nu_se_poate_citi" | null;
}

export function extrageText(html: string, limita = LIMITA_CARACTERE): string {
  const $ = cheerio.load(html);
  $("script, style, noscript, template, svg, iframe, head > meta, head > link").remove();
  const titlu = $("title").first().text().trim();
  $("title").remove();
  const brut = $("main").length ? $("main").first().text() : $("body").length ? $("body").first().text() : $.root().text();
  const corp = brut.replace(/\s+/g, " ").trim();
  const text = [titlu, corp].filter(Boolean).join(". ").trim();
  return text.length > limita ? text.slice(0, limita) : text;
}

/** Doar http(s); fără localhost / adrese private, în afară de originea aplicației (site-urile fictive). */
export function urlPermis(url: string, origin?: string): boolean {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return false;
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") return false;
  if (origin) {
    try {
      if (new URL(origin).origin === u.origin) return true;
    } catch {
      /* origine invalidă: continuăm cu regulile generale */
    }
  }
  const h = u.hostname.toLowerCase();
  if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h === "[::1]") return false;
  if (/^(127\.|10\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)) return false;
  return true;
}

export async function citestePagina(
  url: string,
  opt: { fetch?: typeof fetch; origin?: string; limita?: number; timeoutMs?: number } = {},
): Promise<PaginaCitita> {
  const esec = { url, text: "", caractere: 0, eroare: "nu_se_poate_citi" as const };
  if (!urlPermis(url, opt.origin)) return esec;
  const f = opt.fetch ?? fetch;
  try {
    const r = await f(url, { signal: AbortSignal.timeout(opt.timeoutMs ?? 10_000), redirect: "follow" });
    if (!r.ok) return esec;
    const text = extrageText(await r.text(), opt.limita);
    if (!text) return esec;
    return { url, text, caractere: text.length, eroare: null };
  } catch {
    return esec;
  }
}
