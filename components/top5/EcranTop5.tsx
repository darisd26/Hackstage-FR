// Ecranul 4 · top 5 (cel mai important). Primește brandul și rezultatul potrivirii (forma din anexe/18),
// deci merge la fel pe mock și pe datele reale de la /api/match.

import Link from "next/link";
import type { CSSProperties } from "react";
import { Logo } from "@/components/brand/Logo";
import { Badge, BadgeDateFictive, BadgeGeneratCuAI, Button } from "@/components/ui";
import { fmtEur, fmtK, fmtNumar } from "@/lib/engine/format";
import { CREATORI } from "@/lib/engine/sursa-creatori";
import type { AmprentaBrand, PotrivireCreator, RezultatPotrivire } from "@/lib/types";
import { CardCreator } from "./CardCreator";
import { ExclusiPliati } from "./ExclusiPliati";
import styles from "./top5.module.css";

const PLATFORME: Record<string, string> = { tiktok: "TikTok", instagram: "Instagram", youtube: "YouTube" };

export interface EcranTop5Props {
  brand: AmprentaBrand;
  rezultat: RezultatPotrivire;
}

export function EcranTop5({ brand, rezultat }: EcranTop5Props) {
  const { top, exclusi, combinatie } = rezultat;
  const semnalati = rezultat.semnalati ?? [];
  const live = rezultat.profiluri_live ?? [];
  const toti: PotrivireCreator[] = [...top, ...semnalati];
  const handle = (id: string) =>
    toti.find((c) => c.creator_id === id)?.handle ?? CREATORI.find((c) => c.id === id)?.handle ?? id;

  return (
    <main className={styles.ecran}>
      <header className={`${styles.bara} bara-plutitoare`}>
        <Link href="/" aria-label="OVRlap, înapoi la start" style={{ display: "inline-flex" }}>
          <Logo inaltime={32} />
        </Link>
        <BadgeDateFictive />
      </header>

      <section className={styles.brand} aria-label="Brandul">
        <div>
          <p className={`mono ${styles.eticheta}`}>Brandul</p>
          <h1 className={styles.titluBrand}>{brand.nume}</h1>
          <p className={styles.metaBrand}>
            {brand.produs} ·{" "}
            {(brand.platforme.length ? brand.platforme : [brand.platforma_principala])
              .map((p) => PLATFORME[p] ?? p)
              .join(" + ")}{" "}
            · buget{" "}
            <span className="mono">{fmtEur(brand.buget_eur)}</span> · {brand.public_tinta.orase.join(", ")}
          </p>
        </div>
        <div className={styles.valoriBrand}>
          {brand.valori.map((v) => (
            <Badge key={v} varianta="indigo">
              {v}
            </Badge>
          ))}
          {brand.generat_cu_ai && <BadgeGeneratCuAI />}
        </div>
      </section>

      <section className={styles.sectiune} aria-labelledby="titlu-top">
        {top.length > 0 ? (
          <>
            <h2 id="titlu-top" className={styles.titluTop}>
              Top {top.length} creatori pentru {brand.nume}
            </h2>
            <p className={styles.explicatie}>
              Din <span className="mono">{fmtNumar(rezultat.creatori_analizati)}</span> creatori verificați. Scorul vine din
              formulă: audiență, valori și ton, performanță, integritate, buget.
            </p>
            <ol className={styles.lista}>
              {top.map((c, i) => (
                <li key={c.creator_id}>
                  <CardCreator
                    creator={c}
                    brandId={brand.id}
                    loc={i + 1}
                    index={i}
                    cuButonPrincipal={c.semafor === "verde"}
                    variantaConcept={i === top.findIndex((x) => x.semafor === "verde") ? "principal" : "secundar"}
                  />
                </li>
              ))}
            </ol>
          </>
        ) : (
          <div className={styles.gol} role="status">
            <h2 id="titlu-top" className={styles.titluTop}>
              Nu am găsit creatori potriviți pentru {brand.nume}
            </h2>
            <p className={styles.explicatie}>
              Amprenta brandului a fost analizată complet, dar niciun creator din baza curentă nu trece toate filtrele (buget,
              platformă, orașe țintă sau linii roșii). Poți vedea motivul exact la fiecare creator în secțiunea „Excluși” de mai
              jos sau poți ajusta criteriile.
            </p>
            <Link href="/brief" className={styles.linkActiune}>
              Modifică brief-ul sau criteriile →
            </Link>
          </div>
        )}
      </section>

      {semnalati.length > 0 && (
        <section className={styles.sectiune} aria-labelledby="titlu-semnalati">
          <h2 id="titlu-semnalati" className={styles.titluSectiune}>
            <span className={styles.punctRosu} aria-hidden="true" /> Semnalați{" "}
            <span className={`mono ${styles.numar}`}>{semnalati.length}</span>
          </h2>
          <p className={styles.explicatie}>Trec de filtre, dar au semne de risc mare. Nu intră în top.</p>
          <ol className={styles.lista}>
            {semnalati.map((c, i) => (
              <li key={c.creator_id}>
                <CardCreator creator={c} brandId={brand.id} loc={null} index={top.length + i} />
              </li>
            ))}
          </ol>
        </section>
      )}

      <ExclusiPliati exclusi={exclusi} />

      {live.length > 0 && (
        <section className={styles.sectiune} aria-labelledby="titlu-live">
          <h2 id="titlu-live" className={styles.titluSectiune}>
            Profiluri live, neanalizate <span className={`mono ${styles.numar}`}>{live.length}</span>
          </h2>
          <p className={styles.explicatie}>Nu au scor până nu trec prin analiza live. Nu intră în top.</p>
          <ul className={styles.listaLive}>
            {live.map((p) => (
              <li key={p.creator_id} className={styles.randLive}>
                <span className={styles.initiale} aria-hidden="true">
                  {p.initiale}
                </span>
                <span className={styles.liveNume}>
                  <strong>{p.nume_afisat}</strong>
                  <span className={`mono ${styles.meta}`}>
                    {p.handle} · {p.nisa} · {PLATFORME[p.platforma] ?? p.platforma} · {fmtK(p.urmaritori)} urmăritori
                  </span>
                </span>
                <span className={`mono ${styles.faraScor}`}>fără scor</span>
                <Button varianta="fantoma">Analizează</Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={`${styles.sectiune} ${styles.combinatie}`} aria-labelledby="titlu-combinatie">
        <h2 id="titlu-combinatie" className={styles.titluSectiune}>
          Combinația recomandată în buget
        </h2>
        {combinatie.creatori.length > 0 && (
          <>
            <div className={styles.combinatieCifre}>
              <div>
                <p className={`mono ${styles.eticheta}`}>Cost total</p>
                <p className={`mono ${styles.cifraMare}`}>
                  {fmtEur(combinatie.total_eur)}{" "}
                  <span className={styles.cifraMica}>din {fmtEur(brand.buget_eur)}</span>
                </p>
              </div>
              <div>
                <p className={`mono ${styles.eticheta}`}>Vizualizări estimate</p>
                <p className={`mono ${styles.cifraMare}`}>~{fmtK(combinatie.vizualizari_estimate)}</p>
              </div>
              <div>
                <p className={`mono ${styles.eticheta}`}>Creatori</p>
                <p className={`mono ${styles.handleuri}`}>{combinatie.creatori.map(handle).join(" · ")}</p>
              </div>
            </div>
            <div className={styles.bugetBara} aria-hidden="true">
              <span
                className={styles.bugetUmplere}
                style={{ "--p": Math.min(1, combinatie.total_eur / Math.max(1, brand.buget_eur)) } as CSSProperties}
              />
            </div>
          </>
        )}
        <p className={styles.explicatie}>
          {rezultat.buget_mesaj}
          {combinatie.include_micro && !rezultat.buget_mesaj.includes("micro-influencer") ? " Include un micro-influencer." : ""}
        </p>
      </section>
    </main>
  );
}
