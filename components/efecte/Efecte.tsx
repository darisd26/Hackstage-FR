"use client";

// Efectele comune ale redesignului, pornite o singură dată din app/layout.tsx:
// 1. [data-apare]      → primește clasa „vazut” când intră în ecran (intrare 3D ușoară, o singură dată).
// 2. [data-inclinare]  → se înclină în 3D după cursor (doar pe dispozitive cu mouse).
// 3. html[data-coborare] → „jos” când coborâm pagina, „sus” când urcăm (bara plutitoare se ascunde și revine).
// Fără mișcare redusă: CSS-ul arată tot direct, iar scriptul nu pornește nimic.

import { useEffect } from "react";

declare global {
  interface Window {
    __miscareGata?: boolean;
  }
}

export function Efecte() {
  useEffect(() => {
    const root = document.documentElement;
    const miscareRedusa = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.__miscareGata = true;
    if (miscareRedusa) {
      root.classList.remove("miscare");
      return;
    }

    // 1. Apariția la scroll
    const io = new IntersectionObserver(
      (intrari) => {
        for (const e of intrari) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("vazut");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0 },
    );
    const urmarite = new WeakSet<Element>();
    const scaneaza = () => {
      document.querySelectorAll("[data-apare]:not(.vazut)").forEach((el) => {
        if (urmarite.has(el)) return;
        urmarite.add(el);
        io.observe(el);
      });
    };
    scaneaza();
    // Ecranele client (top 5, campanie) adaugă elemente după prima afișare.
    const mo = new MutationObserver(() => scaneaza());
    mo.observe(document.body, { childList: true, subtree: true });

    // 2. Înclinarea 3D după cursor
    const cuMouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
    let tinta: HTMLElement | null = null;
    let raf = 0;
    let ultim: PointerEvent | null = null;
    const aplica = () => {
      raf = 0;
      if (!tinta || !ultim) return;
      const r = tinta.getBoundingClientRect();
      const x = (ultim.clientX - r.left) / r.width - 0.5;
      const y = (ultim.clientY - r.top) / r.height - 0.5;
      const putere = Number(tinta.dataset.inclinare) || 6;
      tinta.style.setProperty("--ry", `${(x * putere).toFixed(2)}deg`);
      tinta.style.setProperty("--rx", `${(-y * putere).toFixed(2)}deg`);
      tinta.style.setProperty("--lx", `${((x + 0.5) * 100).toFixed(1)}%`);
      tinta.style.setProperty("--ly", `${((y + 0.5) * 100).toFixed(1)}%`);
    };
    const reseteaza = (el: HTMLElement) => {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
      el.classList.remove("inclinat");
    };
    const misca = (ev: PointerEvent) => {
      const el = (ev.target as Element | null)?.closest<HTMLElement>("[data-inclinare]") ?? null;
      if (el !== tinta) {
        if (tinta) reseteaza(tinta);
        tinta = el;
        tinta?.classList.add("inclinat");
      }
      if (!tinta) return;
      ultim = ev;
      if (!raf) raf = requestAnimationFrame(aplica);
    };
    const iese = () => {
      if (tinta) reseteaza(tinta);
      tinta = null;
    };
    if (cuMouse) {
      document.addEventListener("pointermove", misca, { passive: true });
      document.addEventListener("pointerleave", iese);
    }

    // 3. Direcția scrollului, pentru bara plutitoare
    let yVechi = window.scrollY;
    let rafScroll = 0;
    const laScroll = () => {
      if (rafScroll) return;
      rafScroll = requestAnimationFrame(() => {
        rafScroll = 0;
        const y = window.scrollY;
        if (Math.abs(y - yVechi) < 6) return;
        root.dataset.coborare = y > yVechi && y > 160 ? "jos" : "sus";
        root.dataset.derulat = y > 24 ? "da" : "nu";
        yVechi = y;
      });
    };
    window.addEventListener("scroll", laScroll, { passive: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(raf);
      cancelAnimationFrame(rafScroll);
      document.removeEventListener("pointermove", misca);
      document.removeEventListener("pointerleave", iese);
      window.removeEventListener("scroll", laScroll);
    };
  }, []);

  return null;
}

// Rulează în <head>, înainte de prima afișare: ascundem elementele de animat doar dacă mișcarea e permisă,
// iar dacă scriptul principal nu pornește în 3 s, nu lăsăm nimic ascuns.
export const SCRIPT_MISCARE = `(()=>{try{var r=document.documentElement;if(!matchMedia('(prefers-reduced-motion: reduce)').matches){r.classList.add('miscare');setTimeout(function(){if(!window.__miscareGata)r.classList.remove('miscare')},3000)}}catch(e){}})();`;
