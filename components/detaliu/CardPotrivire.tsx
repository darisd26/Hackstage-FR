"use client";

// Cardul de potrivire de distribuit: o imagine 9:16 (1080 × 1920) cu buclele brand × creator, scorul și „de ce”-ul.
// Buclele se desenează dintr-un SVG (lib/semnatura/card.ts), apoi se pun pe canvas; textul se scrie pe canvas cu fonturile
// deja încărcate de pagină (document.fonts), fiindcă un SVG folosit ca imagine nu vede fonturile paginii.
// Previzualizarea e chiar imaginea care se descarcă.

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui";
import { CULORI } from "@/lib/design/tokens";
import {
  CARD_INALTIME,
  CARD_LATIME,
  imparteInRanduri,
  numeFisierCard,
  svgBucleCard,
  TEXT_ALT_CARD,
  ZONA_BUCLE,
  type DateCard,
} from "@/lib/semnatura/card";
import styles from "./detaliu.module.css";

const NUME_FONT_VAR = { titlu: "--font-titlu", text: "--font-text", mono: "--font-mono" } as const;
const familie = (v: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || "sans-serif";

function incarcaImagine(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, nu) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => nu(new Error("Imaginea buclelor nu s-a putut încărca."));
    img.src = src;
  });
}

/** Desenează cardul pe un canvas 1080 × 1920. Așteaptă fonturile paginii. */
export async function deseneazaCard(d: DateCard): Promise<HTMLCanvasElement> {
  const titlu = familie(NUME_FONT_VAR.titlu);
  const text = familie(NUME_FONT_VAR.text);
  const mono = familie(NUME_FONT_VAR.mono);
  const diacritice = "ĂÎÂȘȚăîâșț";
  await Promise.all([
    document.fonts.load(`700 64px ${titlu}`, diacritice),
    document.fonts.load(`400 64px ${titlu}`, diacritice),
    document.fonts.load(`400 40px ${text}`, diacritice),
    document.fonts.load(`700 120px ${mono}`, "0123456789%"),
    document.fonts.load(`400 30px ${mono}`, diacritice),
  ]);
  await document.fonts.ready;

  const { svg, centruIntersectie } = svgBucleCard(d);
  const bucle = await incarcaImagine(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);

  const canvas = document.createElement("canvas");
  canvas.width = CARD_LATIME;
  canvas.height = CARD_INALTIME;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvasul nu e disponibil.");
  const centru = CARD_LATIME / 2;

  ctx.fillStyle = CULORI.albCurat;
  ctx.fillRect(0, 0, CARD_LATIME, CARD_INALTIME);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // sigla: „OVR” bold + „lap” subțire, indigo
  ctx.font = `700 72px ${titlu}`;
  const wOvr = ctx.measureText("OVR").width;
  ctx.font = `400 72px ${titlu}`;
  const wLap = ctx.measureText("lap").width;
  ctx.textAlign = "left";
  ctx.fillStyle = CULORI.indigo;
  ctx.font = `700 72px ${titlu}`;
  ctx.fillText("OVR", centru - (wOvr + wLap) / 2, 170);
  ctx.font = `400 72px ${titlu}`;
  ctx.fillText("lap", centru - (wOvr + wLap) / 2 + wOvr, 170);
  ctx.textAlign = "center";

  // brand × creator
  ctx.font = `600 64px ${titlu}`;
  ctx.fillStyle = CULORI.indigo;
  ctx.fillText(ajusteaza(ctx, d.numeBrand, 900), centru, 340);
  ctx.font = `400 48px ${titlu}`;
  ctx.fillStyle = CULORI.textSecundar;
  ctx.fillText("×", centru, 410);
  ctx.font = `600 64px ${titlu}`;
  ctx.fillStyle = CULORI.indigoInchis;
  ctx.fillText(ajusteaza(ctx, d.numeCreator, 900), centru, 490);

  // buclele și scorul pe zona comună
  ctx.drawImage(bucle, ZONA_BUCLE.x, ZONA_BUCLE.y, ZONA_BUCLE.latime, ZONA_BUCLE.inaltime);
  ctx.fillStyle = CULORI.indigoInchis;
  ctx.textBaseline = "middle";
  ctx.font = `700 120px ${mono}`;
  ctx.fillText(`${d.scor}%`, ZONA_BUCLE.x + centruIntersectie[0], ZONA_BUCLE.y + centruIntersectie[1] - 14);
  ctx.font = `700 34px ${mono}`;
  ctx.fillText("MATCH", ZONA_BUCLE.x + centruIntersectie[0], ZONA_BUCLE.y + centruIntersectie[1] + 70);
  ctx.textBaseline = "alphabetic";

  // „de ce”, scurt
  ctx.font = `400 44px ${text}`;
  ctx.fillStyle = CULORI.indigoInchis;
  const randuri = imparteInRanduri(d.deCe, 840, (s) => ctx.measureText(s).width, 6);
  randuri.forEach((r, i) => ctx.fillText(r, centru, 1290 + i * 66));

  // badge: date fictive
  const eticheta = "DATE FICTIVE PENTRU DEMO";
  ctx.font = `400 30px ${mono}`;
  const wBadge = ctx.measureText(eticheta).width + 72;
  ctx.fillStyle = CULORI.indigoInchis;
  roundRect(ctx, centru - wBadge / 2, 1700, wBadge, 70, 14);
  ctx.fill();
  ctx.fillStyle = CULORI.textPeInchis;
  ctx.textBaseline = "middle";
  ctx.fillText(eticheta, centru, 1736);
  ctx.textBaseline = "alphabetic";
  return canvas;
}

/** Scurtează un text cu „…” până încape în `latime`, pe fontul curent al contextului. */
function ajusteaza(ctx: CanvasRenderingContext2D, t: string, latime: number): string {
  if (ctx.measureText(t).width <= latime) return t;
  let s = t;
  while (s.length > 1 && ctx.measureText(s + "…").width > latime) s = s.slice(0, -1);
  return s.trimEnd() + "…";
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export interface CardPotrivireProps extends DateCard {
  brandId: string;
  creatorId: string;
}

export function CardPotrivire({ brandId, creatorId, ...d }: CardPotrivireProps) {
  const [previzualizare, setPrevizualizare] = useState<string | null>(null);
  const [eroare, setEroare] = useState<string | null>(null);
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const cheie = JSON.stringify(d);

  useEffect(() => {
    let anulat = false;
    setEroare(null);
    deseneazaCard(JSON.parse(cheie) as DateCard)
      .then((c) => {
        if (anulat) return;
        canvas.current = c;
        setPrevizualizare(c.toDataURL("image/png"));
      })
      .catch((e: unknown) => {
        if (!anulat) setEroare(e instanceof Error ? e.message : "Cardul nu s-a putut desena.");
      });
    return () => {
      anulat = true;
    };
  }, [cheie]);

  const salveaza = () => {
    const c = canvas.current;
    if (!c) return;
    c.toBlob((blob) => {
      if (!blob) {
        setEroare("Imaginea nu s-a putut crea.");
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = numeFisierCard(brandId, creatorId);
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  };

  return (
    <div className={styles.cardDistribuit}>
      <div className={styles.cardPrevizualizare}>
        {/* eslint-disable-next-line @next/next/no-img-element -- imagine generată local, nu are rost optimizarea */}
        {previzualizare ? <img src={previzualizare} alt={TEXT_ALT_CARD(d)} width={CARD_LATIME} height={CARD_INALTIME} /> : <div className={styles.cardGol} aria-busy={!eroare} />}
      </div>
      <div className={styles.cardActiuni}>
        <p>Imagine 9:16 pentru story: buclele brand × creator, scorul și motivul, cu mențiunea „Date fictive pentru demo”.</p>
        <div>
          <Button varianta="fantoma" onClick={salveaza} disabled={!previzualizare}>
            Salvează cardul
          </Button>
        </div>
        {eroare && (
          <p role="alert" className={styles.mut}>
            {eroare}
          </p>
        )}
      </div>
    </div>
  );
}
