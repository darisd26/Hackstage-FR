"use client";

// Ecranul 2 · Firma și brief-ul (anexe/PLAN_DEZVOLTARE §7): site, produsul, despre firmă, brief liber.
// Exemplele rapide (anexe/25) completează câmpurile. La „Generează amprenta”:
// - exemplu ales → jobul de brand pe datele fixe ale brandului (/amprenta?brand=…);
// - altfel → citirea live a site-ului lipit (/amprenta?url=…), care cere cheia AI pe server.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { BadgeDateFictive, Button } from "@/components/ui";
import { salveazaBriefCustom } from "@/lib/amprenta/sesiune";
import { OptiuniDemo } from "./OptiuniDemo";
import styles from "./intrare.module.css";

export interface ExempluBrief {
  id: string;
  nume: string;
  /** calea site-ului fictiv, servit de aplicație: /site/brand-03 */
  site: string;
  produs: string;
  detalii: string;
  brief: string;
}

export interface EcranBriefProps {
  exemple: ExempluBrief[];
  initial: string | null;
}

export function EcranBrief({ exemple, initial }: EcranBriefProps) {
  const router = useRouter();
  const start = exemple.find((e) => e.id === initial) ?? null;
  const [ales, setAles] = useState<string | null>(start?.id ?? null);
  const [site, setSite] = useState(start?.site ?? "");
  const [produs, setProdus] = useState(start?.produs ?? "");
  const [detalii, setDetalii] = useState(start?.detalii ?? "");
  const [brief, setBrief] = useState(start?.brief ?? "");
  const [eroare, setEroare] = useState<string | null>(null);

  function alege(e: ExempluBrief) {
    setAles(e.id);
    setSite(e.site);
    setProdus(e.produs);
    setDetalii(e.detalii);
    setBrief(e.brief);
    setEroare(null);
  }

  function normalizeazaUrl(brut: string): string | undefined {
    const curat = brut.trim();
    if (!curat) return undefined;
    if (/^https?:\/\//i.test(curat)) return curat;
    if (curat.startsWith("/")) return curat;
    return `https://${curat}`;
  }

  function genereaza() {
    if (ales) {
      router.push(`/amprenta?brand=${encodeURIComponent(ales)}`);
      return;
    }
    const url = normalizeazaUrl(site);
    const p = produs.trim() || undefined;
    const d = detalii.trim() || undefined;
    const b = brief.trim() || undefined;
    if (!url && !p && !d && !b) {
      setEroare("Introdu adresa unui site, detalii despre firmă sau alege un brand din „Opțiuni demo”.");
      return;
    }
    if (url && !url.startsWith("/")) {
      try {
        new URL(url);
      } catch {
        setEroare("Adresa site-ului nu pare validă. Exemplu: https://firma-ta.ro");
        return;
      }
    }
    salveazaBriefCustom({ url, produs: p, detalii: d, brief: b });
    const qs = url ? `custom=1&url=${encodeURIComponent(url)}` : "custom=1";
    router.push(`/amprenta?${qs}`);
  }

  // Dacă omul schimbă adresa site-ului, nu mai e exemplul ales.
  function schimbaSite(v: string) {
    setSite(v);
    setEroare(null);
    if (ales && v !== exemple.find((e) => e.id === ales)?.site) setAles(null);
  }

  return (
    <main className={styles.ecran}>
      <header className={`${styles.bara} bara-plutitoare`}>
        <Link href="/" aria-label="OVRlap, înapoi la start">
          <Logo inaltime={32} />
        </Link>
        <BadgeDateFictive />
      </header>

      <div className={styles.antet}>
        <p className={`mono ${styles.eticheta}`}>Pasul 1 din 3 · Firma ta</p>
        <h1 className={styles.titluPagina}>Spune-ne ce vinzi și ce vrei de la campanie</h1>
        <p className={styles.explicatie}>
          Lipești site-ul și scrii brief-ul în cuvintele tale. AI-ul citește tot și face amprenta brandului; pe ea o compară
          formula cu creatorii.
        </p>
      </div>

      <form
        className={styles.formular}
        onSubmit={(ev) => {
          ev.preventDefault();
          genereaza();
        }}
      >
        <div className={styles.camp}>
          <label className={styles.label} htmlFor="site">
            Site-ul firmei
          </label>
          <div className={styles.campRand}>
            <input
              id="site"
              className={styles.input}
              type="text"
              inputMode="url"
              placeholder="https://firma-ta.ro"
              value={site}
              onChange={(e) => schimbaSite(e.target.value)}
            />
            {ales && site.startsWith("/site/") && (
              <a className={styles.link} href={site} target="_blank" rel="noreferrer">
                Vezi site-ul
              </a>
            )}
          </div>
        </div>

        <div className={styles.camp}>
          <label className={styles.label} htmlFor="produs">
            Produsul pe care îl promovezi
          </label>
          <input id="produs" className={styles.input} value={produs} onChange={(e) => setProdus(e.target.value)} />
        </div>

        <div className={styles.camp}>
          <label className={styles.label} htmlFor="detalii">
            Despre firmă
          </label>
          <textarea id="detalii" className={styles.textarea} value={detalii} onChange={(e) => setDetalii(e.target.value)} />
        </div>

        <div className={styles.camp}>
          <label className={styles.label} htmlFor="brief">
            Brief-ul, în cuvintele tale
          </label>
          <textarea
            id="brief"
            className={styles.textarea}
            placeholder="Pe cine vrei să atingi, ce ton, ce nu vrei să apară, pe ce rețele (una sau mai multe), ce buget."
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
          />
        </div>

        <div className={styles.subsol}>
          {eroare ? (
            <p className={styles.eroare} role="alert">
              {eroare}
            </p>
          ) : (
            <p className={styles.explicatie}>Durează câteva secunde. Vezi fiecare pas pe care îl face AI-ul.</p>
          )}
          <Button varianta="principal" type="submit">
            Generează amprenta
          </Button>
        </div>
      </form>

      <OptiuniDemo
        titlu="Branduri demo"
        explicatie="Opt branduri fictive, fiecare cu site-ul și brief-ul lui. Alege unul și completăm formularul."
        optiuni={exemple.map((e) => ({ id: e.id, titlu: e.nume, detalii: e.produs }))}
        ales={ales}
        laAlegere={(id) => {
          const e = exemple.find((x) => x.id === id);
          if (e) alege(e);
        }}
      />
    </main>
  );
}
